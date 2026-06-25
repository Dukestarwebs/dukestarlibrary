'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, LogOut, BookOpen } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Order } from '@/lib/types';
import { formatUGX } from '@/lib/utils';
import AnimatedReveal from '@/components/AnimatedReveal';

export default function AccountPage() {
  const { user, loading, getToken, signOut } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const token = await getToken();
      const res = await fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setOrders(data.orders);
    })();
  }, [user, getToken]);

  if (!user) return null;

  return (
    <main className="px-5 py-16 md:px-16">
      <div className="mx-auto max-w-container">
        <AnimatedReveal className="flex flex-col items-start justify-between gap-4 border-b border-accent-subtle pb-8 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-headline-md text-on-surface">My Collection</h1>
            <p className="mt-1 font-body text-on-surface-variant">{user.email}</p>
          </div>
          <button
            onClick={() => signOut().then(() => router.push('/'))}
            className="inline-flex items-center gap-2 rounded border border-accent-subtle px-4 py-2 font-body text-label-md uppercase tracking-wide text-on-surface-variant hover:border-primary hover:text-primary"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </AnimatedReveal>

        <h2 className="mt-10 font-display text-headline-sm text-on-surface">Order History</h2>

        {orders.length === 0 ? (
          <p className="mt-4 font-body text-on-surface-variant">You haven&apos;t made any purchases yet.</p>
        ) : (
          <div className="mt-6 flex flex-col gap-6">
            {orders.map((order) => (
              <AnimatedReveal key={order.id} className="rounded border border-accent-subtle bg-surface-container-low p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-accent-subtle pb-4">
                  <div>
                    <p className="font-body text-sm text-outline">
                      {new Date(order.createdAt).toLocaleDateString('en-UG')} • {order.id}
                    </p>
                    <p className="font-body text-sm capitalize text-on-surface-variant">Status: {order.status}</p>
                  </div>
                  <span className="font-body text-price-tag text-primary">{formatUGX(order.totalUGX)}</span>
                </div>
                <ul className="mt-4 flex flex-col gap-3">
                  {order.items.map((item) => (
                    <li key={item.bookId} className="flex items-center gap-3">
                      <BookOpen size={18} className="text-primary" />
                      <span className="flex-1 font-body text-sm text-on-surface">{item.title}</span>
                      {order.status === 'paid' && (
                        <a
                          href={`/api/download/${order.id}/${item.bookId}`}
                          className="inline-flex items-center gap-1 font-body text-xs uppercase tracking-wide text-primary hover:underline"
                        >
                          <Download size={14} />
                          Download
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </AnimatedReveal>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
