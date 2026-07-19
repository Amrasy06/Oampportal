import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, buildPrismaWhere } from '@/lib/rbac';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role === 'installer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const where = buildPrismaWhere(user);
  const buildings = await prisma.tbl_development.findMany({
    where,
    orderBy: { BuildingID: 'asc' },
    include: { _count: { select: { registrations: true } } },
  });
  return NextResponse.json(buildings);
}

export async function POST(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await request.json();
  const where = buildPrismaWhere(user);
  const building = await prisma.tbl_development.create({
    data: { ...data, ...where },
  });
  return NextResponse.json(building);
}

export async function PUT(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get('id'));
  const data = await request.json();
  const where = buildPrismaWhere(user);
  const building = await prisma.tbl_development.update({
    where: { BuildingID: id },
    data,
  });
  return NextResponse.json(building);
}

export async function DELETE(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const BuildingID = parseInt(searchParams.get('id'));
  await prisma.tbl_development.delete({ where: { BuildingID } });
  return NextResponse.json({ success: true });
}
