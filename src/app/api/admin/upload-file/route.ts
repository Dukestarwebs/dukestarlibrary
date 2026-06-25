import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { uploadBookFile } from '@/lib/r2';

export const runtime = 'nodejs';

const ALLOWED = ['application/pdf', 'application/epub+zip'];

export async function POST(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
  if (!ALLOWED.includes(file.type) && !/\.(pdf|epub)$/i.test(file.name)) {
    return NextResponse.json({ error: 'Only PDF or EPUB files are supported.' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileKey = await uploadBookFile(buffer, file.name, file.type || 'application/pdf');
  const fileFormat = file.name.toLowerCase().endsWith('.epub') ? 'epub' : 'pdf';

  return NextResponse.json({ fileKey, fileFormat, fileSizeBytes: buffer.byteLength });
}
