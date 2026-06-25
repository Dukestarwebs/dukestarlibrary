'use client';

import { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Wallet, ShoppingBag, Users, BookMarked } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { formatUGX } from '@/lib/utils';
import { Order, SalesSummary } from '@/lib/types';

export default function AdminDashboard() {
  const { getToken } = useAuth();
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [chartData, setChartData] = useState<{ date: string; revenueUGX: number }[]>([]);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const res = await fetch('/api/admin/sales-summary', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) {
        setSummary(data.summary);
        setRecentOrders(data.recentOrders);
        setChartData(data.dailyRevenue);
      }
    })();
  }, [getToken]);

  const cards = [
    { label: 'Total Revenue', value: summary ? formatUGX(summary.totalRevenueUGX) : '—', icon: Wallet },
    { label: 'Orders', value: summary?.totalOrders ?? '—', icon: ShoppingBag },
    { label: 'Customers', value: summary?.totalCustomers ?? '—', icon: Users },
    { label: 'Books Sold', value: summary?.totalBooksSold ?? '—', icon: BookMarked },
  ];

  return (
    <div>
      <h1 className="font-display text-headline-md text-on-surface">Dashboard</h1>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded border border-accent-subtle bg-surface-container-low p-5">
            <c.icon className="text-primary" size={22} />
            <p className="mt-3 font-display text-xl text-on-surface">{c.value}</p>
            <p className="font-body text-sm text-outline">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded border border-accent-subtle bg-surface-container-low p-5">
        <h2 className="font-display text-headline-sm text-on-surface">Revenue, last 14 days</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f2ca50" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#f2ca50" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333535" />
              <XAxis dataKey="date" tick={{ fill: '#99907c', fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
              <YAxis tick={{ fill: '#99907c', fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip
                contentStyle={{ background: '#1e2020', border: '1px solid #4d4635' }}
                labelStyle={{ color: '#e2e2e2' }}
                formatter={(v: number) => formatUGX(v)}
              />
              <Area type="monotone" dataKey="revenueUGX" stroke="#f2ca50" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-8 rounded border border-accent-subtle bg-surface-container-low p-5">
        <h2 className="font-display text-headline-sm text-on-surface">Recent Orders</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left font-body text-sm">
            <thead>
              <tr className="text-outline">
                <th className="py-2 pr-4">Order</th>
                <th className="py-2 pr-4">Customer</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="border-t border-accent-subtle">
                  <td className="py-2 pr-4 text-on-surface">{o.id.slice(0, 8)}</td>
                  <td className="py-2 pr-4 text-on-surface-variant">{o.customerEmail}</td>
                  <td className="py-2 pr-4 capitalize text-on-surface-variant">{o.status}</td>
                  <td className="py-2 pr-4 text-primary">{formatUGX(o.totalUGX)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
