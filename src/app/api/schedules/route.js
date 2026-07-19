import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, getScheduleFilter } from '@/lib/rbac';

export async function GET(request) {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('InstallationID');
  const scheduleFilter = getScheduleFilter(user);

  if (id) {
    const schedule = await prisma.tbl_schedule.findFirst({
      where: { InstallationID: parseInt(id), ...scheduleFilter },
      include: {
        registration: {
          include: { plan: true, building: true },
        },
      },
    });
    return NextResponse.json(schedule || { error: 'Not found' }, { status: schedule ? 200 : 404 });
  }

  const schedules = await prisma.tbl_schedule.findMany({
    where: scheduleFilter,
    orderBy: [{ InstallationStatus: 'asc' }, { InstallationID: 'desc' }],
    include: {
      registration: {
        include: { plan: true, building: true },
      },
    },
  });
  return NextResponse.json(schedules);
}

export async function PUT(request) {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const data = await request.json();
  const { InstallationID, ...rest } = data;

  const scheduleFilter = getScheduleFilter(user);
  const existing = await prisma.tbl_schedule.findFirst({
    where: { InstallationID, ...scheduleFilter },
  });
  if (!existing) {
    return NextResponse.json({ error: 'Not found or forbidden' }, { status: 404 });
  }

  if (user.role === 'installer') {
    const allowed = ['InstallationStatus', 'FiberReady', 'FiberDropPhoto', 'ONUSerialNumber', 'ONUBehaviorPhoto', 'ONUSerialPhoto', 'RouterSerialNumber', 'BroadbandSetupPhoto', 'RouterSerialPhoto', 'Urgent'];
    const filtered = {};
    for (const key of allowed) {
      if (rest[key] !== undefined) filtered[key] = rest[key];
    }
    const schedule = await prisma.tbl_schedule.update({
      where: { InstallationID },
      data: filtered,
    });
    return NextResponse.json(schedule);
  }

  const schedule = await prisma.tbl_schedule.update({
    where: { InstallationID },
    data: rest,
  });
  return NextResponse.json(schedule);
}

export async function POST(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await request.json();
  const schedule = await prisma.tbl_schedule.create({ data });
  return NextResponse.json(schedule);
}

export async function DELETE(request) {
  const user = await getUserFromRequest();
  if (!user || user.role !== 'nais') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const InstallationID = parseInt(searchParams.get('id'));
  await prisma.tbl_schedule.delete({ where: { InstallationID } });
  return NextResponse.json({ success: true });
}
