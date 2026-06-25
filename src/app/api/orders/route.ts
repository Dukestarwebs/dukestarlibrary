import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedUser } from '@/lib/auth/verify';
import { getOrdersByCustomer } from '@/lib/data/orders';

export async function GET(req: NextRequest) {
  const user = await getVerifiedUser(req);
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  const orders = await getOrdersByCustomer(user.uid);
  return NextResponse.json({ orders });
}
