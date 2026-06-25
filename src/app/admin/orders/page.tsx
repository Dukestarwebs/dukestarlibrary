'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Order } from '@/lib/types';
import { formatUGX } from '@/lib/utils';

const STATUS_COLORS: Record<string, string> = {
  paid: 'text-primary',
  pending: 'text-on-surface-variant',
  failed: 'text-error',
  cancelled: 'text-outline',
};

export default function AdminOrdersPage() {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const res = await fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setOrders(data.orders);
      setLoading(false);
    })();
  }, [getToken]);

  return (
    <div>
      <h1 className="font-display text-headline-md text-on-surface">Sales</h1>

      {loading ? (
        <p className="mt-8 font-body text-on-surface-variant">Loading…</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded border border-accent-subtle">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-surface-container-low">
              <tr className="text-outline">
                <th className="py-3 pl-4">Date</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Items</th>
                <th className="py-3 pr-4">Coupon</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-accent-subtle">
                  <td className="py-3 pl-4 text-on-surface-variant">{new Date(o.createdAt).toLocaleDateString('en-UG')}</td>
                  <td className="py-3 pr-4 text-on-surface">{o.customerEmail}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{o.items.length}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{o.couponCode || '—'}</td>
                  <td className={`py-3 pr-4 capitalize ${STATUS_COLORS[o.status] || ''}`}>{o.status}</td>
                  <td className="py-3 pr-4 text-primary">{formatUGX(o.totalUGX)}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-outline">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
