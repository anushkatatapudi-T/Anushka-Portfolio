import { NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import fs from 'fs';
import { randomUUID } from 'crypto';
import { MAX_UPLOAD_BYTES, validateUpload } from '@/lib/upload-validation';
import path from 'path';

export async function POST(request: Request) {
  if (!isAuthorized()) {
    return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: 'Maximum upload size is 5 MB' }, { status: 413 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const error = validateUpload(file.name, file.type, buffer);
    if (error) return NextResponse.json({ error }, { status: 400 });
    const sanitizeFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${randomUUID()}_${sanitizeFilename.slice(-120)}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, buffer, { flag: 'wx' });

    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
  }
}
