import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, buildPrismaWhere } from '@/lib/rbac';

// CSV export of subscribers (role-scoped)
export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'nais') return NextResponse.json({ error: 'Forbidden' }, { status: 403 }); // superadmin only

  const subs = await prisma.tbl_registration.findMany({
    where: buildPrismaWhere(user),
    orderBy: { ID: 'asc' },
    include: {
      plan: true, building: true,
      schedules: { take: 1, orderBy: { InstallationID: 'desc' } },
    },
  });

  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const header = ['No', 'Order ID', 'Client Name', 'Phone', 'Email', 'Unit', 'Floor', 'Block',
    'Building', 'Package', 'PPPoE Username', 'Contract Start', 'Installation Status'];
  const lines = [header.join(',')];
  subs.forEach((s, i) => {
    const sched = s.schedules[0] || {};
    lines.push([
      i + 1, s.IC_PassportNumber, s.ClientName, s.ContactNumber, s.EmailAddress || '',
      s.UnitNumber || '', s.FloorNumber || '', s.BlockNumber || '',
      s.building?.BuildingName || '', s.plan?.PlanName || '',
      sched.PPPOE_Username || '',
      sched.ScheduledDate ? new Date(sched.ScheduledDate).toLocaleDateString('en-GB') : '',
      sched.InstallationStatus || '',
    ].map(esc).join(','));
  });

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename=subscribers-report-${new Date().toISOString().slice(0, 10)}.csv`,
    },
  });
}
