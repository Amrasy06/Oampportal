import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, buildPrismaWhere, getScheduleFilter } from '@/lib/rbac';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'nais') return NextResponse.json({ error: 'Forbidden' }, { status: 403 }); // superadmin only

  const where = buildPrismaWhere(user);
  const schedWhere = getScheduleFilter(user);

  const [subscribers, completed, pending, assigned] = await Promise.all([
    prisma.tbl_registration.count({ where }),
    prisma.tbl_schedule.count({ where: { ...schedWhere, InstallationStatus: 'Completed' } }),
    prisma.tbl_schedule.count({ where: { ...schedWhere, InstallationStatus: 'Pending Installation' } }),
    prisma.tbl_schedule.count({ where: { ...schedWhere, InstallationStatus: 'Assigned to Tech' } }),
  ]);

  // Plan breakdown with revenue (PriceMonthly x subscribers)
  const planGroups = await prisma.tbl_registration.groupBy({
    by: ['PlanID'], where, _count: { PlanID: true },
  });
  const plans = await prisma.tbl_package_plans.findMany({
    where: { PlanID: { in: planGroups.map((g) => g.PlanID) } },
  });
  const planMap = Object.fromEntries(plans.map((p) => [p.PlanID, p]));
  const planBreakdown = planGroups.map((g) => {
    const p = planMap[g.PlanID] || {};
    return {
      name: p.PlanName || 'Unknown',
      speed: p.SpeedUpDown || '-',
      price: p.PriceMonthly || 0,
      count: g._count.PlanID,
      revenue: (p.PriceMonthly || 0) * g._count.PlanID,
    };
  }).sort((a, b) => b.count - a.count);
  const monthlyRevenue = planBreakdown.reduce((a, p) => a + p.revenue, 0);

  // Monthly installations (last 12 months)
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
  const mm = Object.fromEntries(months.map((m) => [m.key, m]));
  for (const s of allSchedules) {
    const d = new Date(s.ScheduledDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (mm[key]) mm[key].count += 1;
  }

  // Building distribution
  const bGroups = await prisma.tbl_registration.groupBy({
    by: ['BuildingID'], where, _count: { BuildingID: true },
  });
  const bRows = await prisma.tbl_development.findMany({
    where: { BuildingID: { in: bGroups.map((g) => g.BuildingID).filter(Boolean) } },
    select: { BuildingID: true, BuildingName: true },
  });
  const bNames = Object.fromEntries(bRows.map((b) => [b.BuildingID, b.BuildingName]));
  const buildingDistribution = bGroups
    .map((g) => ({ name: bNames[g.BuildingID] || 'Unassigned', count: g._count.BuildingID }))
    .sort((a, b) => b.count - a.count).slice(0, 6);

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    stats: {
      subscribers, completed, pending, assigned,
      completionRate: subscribers ? Math.round((completed / subscribers) * 100) : 0,
      monthlyRevenue,
      avgRevenue: subscribers ? Math.round(monthlyRevenue / subscribers) : 0,
    },
    statusSummary: [
      { name: 'Completed', count: completed },
      { name: 'Pending', count: pending },
      { name: 'Assigned to Tech', count: assigned },
    ].filter((s) => s.count > 0),
    monthlyInstallations: months,
    planBreakdown,
    buildingDistribution,
  });
}
