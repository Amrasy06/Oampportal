import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { getUserFromRequest, buildPrismaWhere } from '@/lib/rbac';

export async function POST(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const workbook = XLSX.read(bytes, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    if (rows.length === 0) {
      return NextResponse.json({ error: 'File is empty' }, { status: 400 });
    }

    const tenantWhere = buildPrismaWhere(user);
    const allBuildings = await prisma.tbl_development.findMany({ where: tenantWhere });
    const allPlans = await prisma.tbl_package_plans.findMany({ where: tenantWhere });

    const buildingMap = {};
    for (const b of allBuildings) {
      buildingMap[b.BuildingName.toLowerCase().trim()] = b.BuildingID;
    }
    const planMap = {};
    for (const p of allPlans) {
      planMap[p.PlanName.toLowerCase().trim()] = p.PlanID;
    }

    let imported = 0;
    let errors = [];

    const col = (r, ...names) => {
      for (const name of names) {
        const v = r[name];
        if (v !== undefined && v !== null && v !== '') return v;
      }
      return '';
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;

      const clientName = col(row, 'Client Name', 'ClientName').toString().trim();
      const icPassport = col(row, 'IC_PassportNumber', 'IC/Passport', 'IC_PassportNumber').toString().trim();
      const contactNumber = col(row, 'Phone', 'ContactNumber').toString().trim();

      if (!clientName || !icPassport || !contactNumber) {
        errors.push(`Row ${rowNum}: Missing required fields (Client Name, Phone, IC/Passport)`);
        continue;
      }

      const buildingName = col(row, 'Development', 'BuildingName').toString().trim();
      const planName = col(row, 'Package', 'PlanName').toString().trim();

      const buildingId = buildingName ? (buildingMap[buildingName.toLowerCase()] || null) : null;
      const planId = planName ? (planMap[planName.toLowerCase()] || null) : null;

      if (planName && !planId) {
        errors.push(`Row ${rowNum}: Package "${planName}" not found. Available: ${allPlans.map(p => p.PlanName).join(', ')}`);
        continue;
      }

      try {
        await prisma.tbl_registration.create({
          data: {
            ...tenantWhere,
            CustomerType: col(row, 'CustomerType').toString().trim() || 'Open Access',
            ClientName: clientName,
            IC_PassportNumber: icPassport,
            ContactNumber: contactNumber,
            EmailAddress: col(row, 'Email', 'EmailAddress').toString().trim() || null,
            UnitNumber: col(row, 'UnitNumber', 'Address').toString().trim() || null,
            FloorNumber: col(row, 'Floor', 'FloorNumber').toString().trim() || null,
            BlockNumber: col(row, 'Block', 'BlockNumber').toString().trim() || null,
            BuildingID: buildingId,
            PlanID: planId || 1,
          },
        });

        imported++;
      } catch (e) {
        if (e.code === 'P2002') {
          errors.push(`Row ${rowNum}: IC/Passport "${icPassport}" already exists`);
        } else {
          errors.push(`Row ${rowNum}: ${e.message}`);
        }
      }
    }

    return NextResponse.json({ imported, errors });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
