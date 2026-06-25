import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { getAllOrders } from '@/lib/data/orders';
import { getAllCustomers } from '@/lib/data/customers';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });

  const [orders, customers] = await Promise.all([getAllOrders(1000), getAllCustomers()]);
  const paidOrders = orders.filter((o) => o.status === 'paid');

  const totalRevenueUGX = paidOrders.reduce((sum, o) => sum + o.totalUGX, 0);
  const totalBooksSold = paidOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
    0
  );

  // Last 14 days revenue, day by day, for the dashboard chart
  const days: { date: string; revenueUGX: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    const revenueUGX = paidOrders
      .filter((o) => new Date(o.createdAt).toISOString().slice(0, 10) === key)
      .reduce((sum, o) => sum + o.totalUGX, 0);
    days.push({ date: key, revenueUGX });
  }

  return NextResponse.json({
    summary: {
      totalRevenueUGX,
      totalOrders: paidOrders.length,
      totalCustomers: customers.length,
      totalBooksSold,
    },
    recentOrders: orders.slice(0, 10),
    dailyRevenue: days,
  });
}
