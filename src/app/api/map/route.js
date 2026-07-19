import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, buildPrismaWhere } from '@/lib/rbac';

// Fallback coordinates (Selangor Cyber Valley area) if a building has none set
const FALLBACK_COORDS = {
  'RSKU Idaman Residensi': { lat: 2.910875, lng: 101.629491 },
  'Residensi Aurora': { lat: 2.909505, lng: 101.62616 },
  Others: { lat: 2.916457, lng: 101.628724 },
};
const DEFAULT_CENTER = { lat: 2.9109, lng: 101.6287 };

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const where = buildPrismaWhere(user);

  const buildings = await prisma.tbl_development.findMany({ where });

  const subscribers = await prisma.tbl_registration.findMany({
    where,
    include: {
      plan: true,
      building: true,
      schedules: { take: 1, orderBy: { InstallationID: 'desc' } },
    },
    orderBy: { ID: 'asc' },
  });

  const mapBuildings = buildings.map((b) => {
    const fb = FALLBACK_COORDS[b.BuildingName] || DEFAULT_CENTER;
    return {
      id: b.BuildingID,
      name: b.BuildingName,
      address: b.Address || '',
      lat: b.Latitude ?? fb.lat,
      lng: b.Longitude ?? fb.lng,
      total: subscribers.filter((s) => s.BuildingID === b.BuildingID).length,
    };
  });

  const mapSubscribers = subscribers.map((s) => {
    const sched = s.schedules[0] || {};
    return {
      id: s.ID,
      orderId: s.IC_PassportNumber,
      name: s.ClientName,
      unit: s.UnitNumber || '',
      block: s.BlockNumber || '',
      buildingId: s.BuildingID,
      building: s.building?.BuildingName || '',
      plan: s.plan?.PlanName || '',
      status: sched.InstallationStatus || 'Pending Installation',
      date: sched.ScheduledDate
        ? new Date(sched.ScheduledDate).toLocaleDateString('en-GB')
        : '',
    };
  });

  return NextResponse.json({ buildings: mapBuildings, subscribers: mapSubscribers });
}
