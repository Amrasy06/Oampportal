import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getUserFromRequest } from '@/lib/rbac';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

export async function POST(request) {
  const user = await getUserFromRequest();
  if (!user || user.role === 'installer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const clientName = formData.get('clientName') || 'unknown';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const safeName = clientName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const folderPath = path.join(UPLOAD_DIR, safeName);
    await mkdir(folderPath, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = file.name;
    const filePath = path.join(folderPath, fileName);
    await writeFile(filePath, buffer);

    const relativePath = `/api/download?path=uploads/${safeName}/${fileName}`;

    return NextResponse.json({
      url: relativePath,
      fileName,
      clientName: safeName,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
