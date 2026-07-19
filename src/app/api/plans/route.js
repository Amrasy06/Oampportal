import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, buildPrismaWhere } from '@/lib/rbac';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role === 'installer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const where = buildPrismaWhere(user);
  const plans = await prisma.tbl_package_plans.findMany({
    where,
    orderBy: { PlanID: 'asc' },
  });
  return NextResponse.json(plans);
}

export async function POST(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await request.json();
  const where = buildPrismaWhere(user);
  const plan = await prisma.tbl_package_plans.create({
    data: { ...data, ...where },
  });
  return NextResponse.json(plan);
}

export async function PUT(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await request.json();
  const { PlanID, ...rest } = data;
  const plan = await prisma.tbl_package_plans.update({
    where: { PlanID },
    data: rest,
  });
  return NextResponse.json(plan);
}

export async function DELETE(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const PlanID = parseInt(searchParams.get('id'));
  await prisma.tbl_package_plans.delete({ where: { PlanID } });
  return NextResponse.json({ success: true });
}
