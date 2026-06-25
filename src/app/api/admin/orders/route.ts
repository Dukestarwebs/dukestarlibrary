import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { getAllOrders } from '@/lib/data/orders';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });
  const orders = await getAllOrders(200);
  return NextResponse.json({ orders });
}
