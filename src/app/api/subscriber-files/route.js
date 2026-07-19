import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getUserFromRequest } from '@/lib/rbac';

export async function GET(request) {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const clientName = searchParams.get('name');
  if (!clientName) return NextResponse.json({ error: 'Missing name' }, { status: 400 });

  const dir = path.join(process.cwd(), 'public', 'uploads', clientName);
  if (!fs.existsSync(dir)) return NextResponse.json({ files: [] });

  const files = fs.readdirSync(dir).map((f) => {
    const url = `/api/download?path=uploads/${encodeURIComponent(clientName)}/${encodeURIComponent(f)}`;
    return { name: f, url };
  });
  return NextResponse.json({ files });
}
