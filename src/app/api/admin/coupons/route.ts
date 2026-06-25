import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { getAllCoupons, createCoupon } from '@/lib/data/coupons';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });
  const coupons = await getAllCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });

  const body = await req.json();
  if (!body.code || !body.type || body.value === undefined) {
    return NextResponse.json({ error: 'code, type, and value are required.' }, { status: 400 });
  }

  const coupon = await createCoupon({
    code: body.code,
    type: body.type,
    value: Number(body.value),
    active: body.active ?? true,
    maxRedemptions: body.maxRedemptions ?? null,
    expiresAt: body.expiresAt ?? null,
  });

  return NextResponse.json({ coupon });
}
