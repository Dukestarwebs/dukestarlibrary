'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Customer } from '@/lib/types';
import { formatUGX } from '@/lib/utils';

export default function AdminCustomersPage() {
  const { getToken } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const res = await fetch('/api/admin/customers', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setCustomers(data.customers);
      setLoading(false);
    })();
  }, [getToken]);

  return (
    <div>
      <h1 className="font-display text-headline-md text-on-surface">Customers</h1>

      {loading ? (
        <p className="mt-8 font-body text-on-surface-variant">Loading…</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded border border-accent-subtle">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-surface-container-low">
              <tr className="text-outline">
                <th className="py-3 pl-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Orders</th>
                <th className="py-3 pr-4">Total Spent</th>
                <th className="py-3 pr-4">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-t border-accent-subtle">
                  <td className="py-3 pl-4 text-on-surface">{c.name}{c.isAdmin && ' (Admin)'}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{c.email}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{c.totalOrders}</td>
                  <td className="py-3 pr-4 text-primary">{formatUGX(c.totalSpentUGX)}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{new Date(c.createdAt).toLocaleDateString('en-UG')}</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-outline">
                    No customers yet.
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
