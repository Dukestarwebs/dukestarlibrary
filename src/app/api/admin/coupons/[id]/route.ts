import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { updateCoupon, deleteCoupon } from '@/lib/data/coupons';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });
  const updates = await req.json();
  delete updates.id;
  delete updates.createdAt;
  await updateCoupon(params.id, updates);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });
  await deleteCoupon(params.id);
  return NextResponse.json({ ok: true });
}
