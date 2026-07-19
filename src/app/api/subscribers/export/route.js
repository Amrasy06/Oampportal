import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { getUserFromRequest, buildPrismaWhere } from '@/lib/rbac';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role === 'installer') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const where = buildPrismaWhere(user);
  const subscribers = await prisma.tbl_registration.findMany({
    where,
    include: {
      plan: true,
      building: true,
      schedules: { take: 1, orderBy: { InstallationID: 'desc' } },
    },
    orderBy: { ID: 'desc' },
  });

  const data = subscribers.map((s, i) => ({
    No: i + 1,
    'Order ID': s.ID,
    'Client Name': s.ClientName,
    Phone: s.ContactNumber,
    Email: s.EmailAddress || '',
    Address: s.building?.Address || '',
    Development: s.building?.BuildingName || '',
    Package: s.plan?.PlanName || '',
    'WIFI SSID': '',
    'Contract Period': s.plan?.ContractDuration || '',
    'PPPOE Username': s.schedules[0]?.PPPOE_Username || '',
    'PPPOE Password': s.schedules[0]?.PPPOE_Password || '',
    'Contract Period (Year)': s.plan?.ContractDuration ? `${s.plan.ContractDuration / 12}` : '',
    'Contract Start Date': '',
    'Contract End Date': '',
    Priority: '',
    'Installation Status': s.schedules[0]?.InstallationStatus || '',
    'Service Status': '',
    'Change of Package Maintain/ Upgrade / Downgrade (if any)': '',
    'Recontract (Yes/No)': '',
    Promotion: '',
    'Billing Start Month': '',
    'Client Status': '',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Subscribers');

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=subscribers.xlsx',
    },
  });
}
