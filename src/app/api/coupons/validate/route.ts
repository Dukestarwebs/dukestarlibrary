import { NextRequest, NextResponse } from 'next/server';
import { getCouponByCode, calculateDiscount } from '@/lib/data/coupons';

export async function POST(req: NextRequest) {
  const { code, subtotalUGX } = await req.json();
  if (!code || typeof subtotalUGX !== 'number') {
    return NextResponse.json({ error: 'A coupon code and subtotal are required.' }, { status: 400 });
  }

  const coupon = await getCouponByCode(code);
  if (!coupon) return NextResponse.json({ error: 'That coupon code was not found.' }, { status: 404 });

  const result = calculateDiscount(coupon, subtotalUGX);
  if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });

  return NextResponse.json({ discountUGX: result.discountUGX, code: coupon.code });
}
