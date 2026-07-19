import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getUserFromRequest } from '@/lib/rbac';

export async function POST(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const type = formData.get('type');

    if (!file || !type) {
      return NextResponse.json({ error: 'Missing file or type' }, { status: 400 });
    }

    const ext = file.name.split('.').pop() || 'png';
    const suffix = user.providerId ? `_${user.providerId}` : '';
    const fileName = type === 'tab_logo' ? `tab-logo${suffix}.${ext}` : `portal-logo${suffix}.${ext}`;
    const dir = path.join(process.cwd(), 'public', 'uploads', 'settings');
    await mkdir(dir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, fileName), buffer);

    const relativePath = `uploads/settings/${fileName}`;

    return NextResponse.json({ path: relativePath, url: `/api/download?path=${relativePath}` });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
