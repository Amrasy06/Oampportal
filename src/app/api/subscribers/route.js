import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, buildPrismaWhere } from '@/lib/rbac';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role === 'installer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const where = buildPrismaWhere(user);
  const subscribers = await prisma.tbl_registration.findMany({
    where,
    orderBy: { ID: 'desc' },
    include: { plan: true, building: true, schedules: true },
  });
  return NextResponse.json(subscribers);
}

export async function POST(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await request.json();
  const { IC_Upload_Link, Bill_Upload_Link, ...rest } = data;
  const where = buildPrismaWhere(user);

  const subscriber = await prisma.tbl_registration.create({
    data: {
      ...rest,
      ...where,
      IC_Upload_Link: IC_Upload_Link || null,
      Bill_Upload_Link: Bill_Upload_Link || null,
    },
  });

  await prisma.tbl_schedule.create({
    data: {
      RegistrationID: subscriber.ID,
      InstallationStatus: 'Pending Installation',
    },
  });

  return NextResponse.json(subscriber);
}

export async function PUT(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await request.json();
  const { ID, ...rest } = data;
  const subscriber = await prisma.tbl_registration.update({
    where: { ID },
    data: rest,
  });
  return NextResponse.json(subscriber);
}

export async function DELETE(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const ID = parseInt(searchParams.get('id'));
  await prisma.tbl_schedule.deleteMany({ where: { RegistrationID: ID } });
  await prisma.tbl_registration.delete({ where: { ID } });
  return NextResponse.json({ success: true });
}
