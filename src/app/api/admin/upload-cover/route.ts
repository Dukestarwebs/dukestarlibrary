import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { uploadCoverImage } from '@/lib/blob';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'Cover must be an image file.' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const url = await uploadCoverImage(buffer, file.name, file.type);
  return NextResponse.json({ url });
}
