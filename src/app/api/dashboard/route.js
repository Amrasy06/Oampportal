import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, buildPrismaWhere, getScheduleFilter } from '@/lib/rbac';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role === 'installer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const where = buildPrismaWhere(user);
  const schedWhere = getScheduleFilter(user);

  const [
    plansCount,
    developmentsCount,
    subscribersCount,
    pendingCount,
    activeCount,
    completedCount,
  ] = await Promise.all([
    prisma.tbl_package_plans.count({ where }),
    prisma.tbl_development.count({ where }),
    prisma.tbl_registration.count({ where }),
    prisma.tbl_schedule.count({ where: { ...schedWhere, InstallationStatus: 'Pending Installation' } }),
    prisma.tbl_schedule.count({ where: { ...schedWhere, InstallationStatus: 'Assigned to Tech' } }),
    prisma.tbl_schedule.count({ where: { ...schedWhere, InstallationStatus: 'Completed' } }),
  ]);

  const recentRegistrations = await prisma.tbl_registration.findMany({
    where,
    take: 6,
    orderBy: { ID: 'desc' },
    include: { plan: true, building: true, schedules: { take: 1, orderBy: { InstallationID: 'desc' } } },
  });

  const recentSchedules = await prisma.tbl_schedule.findMany({
    where: schedWhere,
    take: 6,
    orderBy: { InstallationID: 'desc' },
    include: { registration: { include: { plan: true, building: true } } },
  });

  // ---- Monthly installations trend (last 12 months by ScheduledDate) ----
  const allSchedules = await prisma.tbl_schedule.findMany({
    where: { ...schedWhere, ScheduledDate: { not: null } },
    select: { ScheduledDate: true },
  });
  const now = new Date();
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('en-GB', { month: 'short' }),
      count: 0,
    });
  }
  const monthMap = Object.fromEntries(months.map((m) => [m.key, m]));
  for (const s of allSchedules) {
    const d = new Date(s.ScheduledDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (monthMap[key]) monthMap[key].count += 1;
  }

  // ---- Plan distribution ----
  const planGroups = await prisma.tbl_registration.groupBy({
    by: ['PlanID'],
    where,
    _count: { PlanID: true },
  });
  const planRows = await prisma.tbl_package_plans.findMany({
    where: { PlanID: { in: planGroups.map((g) => g.PlanID) } },
    select: { PlanID: true, PlanName: true },
  });
  const planNames = Object.fromEntries(planRows.map((p) => [p.PlanID, p.PlanName]));
  const planDistribution = planGroups
    .map((g) => ({ name: planNames[g.PlanID] || 'Unknown', count: g._count.PlanID }))
    .sort((a, b) => b.count - a.count);

  // ---- Building distribution ----
  const bGroups = await prisma.tbl_registration.groupBy({
    by: ['BuildingID'],
    where,
    _count: { BuildingID: true },
  });
  const bRows = await prisma.tbl_development.findMany({
    where: { BuildingID: { in: bGroups.map((g) => g.BuildingID).filter(Boolean) } },
    select: { BuildingID: true, BuildingName: true },
  });
  const bNames = Object.fromEntries(bRows.map((b) => [b.BuildingID, b.BuildingName]));
  const buildingDistribution = bGroups
    .map((g) => ({ name: bNames[g.BuildingID] || 'Unassigned', count: g._count.BuildingID }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return NextResponse.json({
    stats: {
      totalPlans: plansCount,
      developments: developmentsCount,
      buildings: developmentsCount,
      subscribers: subscribersCount,
      pendingInstallations: pendingCount,
      activeInstallations: activeCount,
      completed: completedCount,
    },
    monthlyInstallations: months,
    planDistribution,
    buildingDistribution,
    recentRegistrations,
    recentSchedules,
  });
}
