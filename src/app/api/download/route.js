import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import mime from 'mime-types';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get('path');

    if (!filePath) {
      return NextResponse.json({ error: 'Missing path parameter' }, { status: 400 });
    }

    const safePath = filePath.replace(/\.\.\//g, '').replace(/^\/+/g, '');
    const fullPath = path.join(process.cwd(), 'public', safePath);

    const buffer = await readFile(fullPath);
    const mimeType = mime.lookup(fullPath) || 'application/octet-stream';
    const fileName = path.basename(fullPath);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } catch (e) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}
