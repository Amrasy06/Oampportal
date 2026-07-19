import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/rbac';

export async function GET() {
  const user = await getUserFromRequest();
  const providerId = user?.providerId || null;

  const where = providerId ? { providerId } : {};
  const globalSettings = await prisma.tbl_settings.findMany({ where: { providerId: null } });

  let providerSettings = [];
  if (providerId) {
    providerSettings = await prisma.tbl_settings.findMany({ where });
  }

  const rows = [...globalSettings, ...providerSettings];
  const settings = {};
  rows.forEach((r) => { settings[r.Key] = r.Value; });
  return NextResponse.json(settings);
}

export async function PUT(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const providerId = user.providerId || null;

  for (const [key, value] of Object.entries(body)) {
    await prisma.tbl_settings.upsert({
      where: { Key: key },
      update: { Value: value, providerId },
      create: { Key: key, Value: value, providerId },
    });
  }
  return NextResponse.json({ success: true });
}
