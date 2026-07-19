import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

export async function GET() {
  const headers = [
    'No', 'Order ID', 'Client Name', 'Phone', 'Email',
    'Address', 'Block', 'Floor', 'Development', 'Package',
    'Contract Period', 'PPPOE Username', 'PPPOE Password',
    'Contract Period (Months)', 'Contract Start Date', 'Contract End Date',
    'Priority', 'Installation Status', 'Service Status',
    'Change of Package...', 'Recontract', 'Promotion',
    'Billing Start Month', 'Client Status',
  ];

  const data = [
    {
      'No': 1,
      'Order ID': 'ORD-001',
      'Client Name': 'John Doe',
      'Phone': '+6012-345 6789',
      'Email': 'john@email.com',
      'Address': 'A-12-05, Tower A',
      'Block': 'A',
      'Floor': '12',
      'Development': 'Tower A',
      'Package': 'MaxFiber 100Mbps',
      'Contract Period': '24 months',
      'PPPOE Username': 'AHMAD881012',
      'PPPOE Password': 'pass123',
      'Contract Period (Months)': 24,
      'Contract Start Date': '2026-01-01',
      'Contract End Date': '2027-12-31',
      'Priority': 'Normal',
      'Installation Status': 'Pending',
      'Service Status': 'Active',
      'Change of Package...': '',
      'Recontract': 'No',
      'Promotion': '',
      'Billing Start Month': 'Jan 2026',
      'Client Status': 'Active',
    },
  ];

  const ws = XLSX.utils.json_to_sheet(data);

  ws['!cols'] = headers.map(h => ({ wch: Math.max(h.length + 2, 18) }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Import Template');

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=subscriber_import_template.xlsx',
    },
  });
}
