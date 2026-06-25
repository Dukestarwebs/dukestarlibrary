import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email || typeof email !== 'string') {
    return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
  }
  await adminDb.collection('newsletter_subscribers').doc(email.toLowerCase()).set({
    email: email.toLowerCase(),
    subscribedAt: Date.now(),
  });
  return NextResponse.json({ ok: true });
}
