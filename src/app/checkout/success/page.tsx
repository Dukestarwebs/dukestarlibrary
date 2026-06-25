'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Download, ArrowLeft, Printer, BookOpen, Smartphone, XCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Order } from '@/lib/types';
import { formatUGX } from '@/lib/utils';
import AnimatedReveal from '@/components/AnimatedReveal';

const POLL_INTERVAL_MS = 3500;

export default function SuccessPage() {
  const orderId = useSearchParams().get('orderId');
  const { getToken, loading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (loading || !orderId) return;

    async function fetchOrder() {
      const token = await getToken();
      const res = await fetch(`/api/orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load your order.');
        return;
      }
      setOrder(data.order);
      if (data.order.status !== 'pending' && intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    fetchOrder();
    intervalRef.current = setInterval(fetchOrder, POLL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [orderId, loading, getToken]);

  if (error) {
    return <main className="px-5 py-24 text-center font-body text-on-surface-variant">{error}</main>;
  }

  if (!order) {
    return <main className="px-5 py-24 text-center font-body text-on-surface-variant">Loading your order…</main>;
  }

  if (order.status === 'pending') {
    return (
      <main className="px-5 py-20 text-center">
        <AnimatedReveal className="mx-auto max-w-md">
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/30" />
            <Smartphone className="relative text-primary" size={40} strokeWidth={1.25} />
          </div>
          <h1 className="mt-6 font-display text-headline-sm text-on-surface">Check Your Phone</h1>
          <p className="mt-3 font-body text-body-md text-on-surface-variant">
            We&apos;ve sent a payment prompt to <strong className="text-on-surface">{order.customerPhone}</strong>{' '}
            for {formatUGX(order.totalUGX)}. Enter your mobile money PIN to approve it.
          </p>
          <p className="mt-6 font-body text-sm text-outline">This page updates automatically once you approve.</p>
        </AnimatedReveal>
      </main>
    );
  }

  if (order.status === 'failed') {
    return (
      <main className="px-5 py-20 text-center">
        <AnimatedReveal className="mx-auto max-w-md">
          <XCircle className="mx-auto text-error" size={48} strokeWidth={1.25} />
          <h1 className="mt-4 font-display text-headline-sm text-on-surface">Payment Failed</h1>
          <p className="mt-3 font-body text-body-md text-on-surface-variant">
            The payment wasn&apos;t completed — it may have been declined or timed out. No charge was made.
          </p>
          <Link
            href="/checkout"
            className="mt-6 inline-block rounded bg-primary px-6 py-3 font-body text-label-md uppercase tracking-wide text-on-primary hover:bg-primary-container"
          >
            Try Again
          </Link>
        </AnimatedReveal>
      </main>
    );
  }

  return (
    <main className="px-5 py-16 md:px-16">
      <div className="mx-auto max-w-2xl text-center">
        <AnimatedReveal>
          <CheckCircle2 className="mx-auto text-primary" size={56} strokeWidth={1.25} />
          <h1 className="mt-4 font-display text-headline-md text-on-surface">Payment Successful</h1>
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            Your intellectual journey awaits. Thank you for choosing Dukestar.
          </p>
        </AnimatedReveal>

        <AnimatedReveal delay={0.1} className="mt-10 grid grid-cols-2 gap-6 rounded border border-accent-subtle bg-surface-container-low p-6 text-left">
          <Detail label="Transaction ID" value={order.paymentReference || order.id} />
          <Detail label="Amount Paid" value={formatUGX(order.totalUGX)} />
          <Detail label="Date & Time" value={new Date(order.createdAt).toLocaleString('en-UG')} />
          <Detail label="Payment Method" value="Mobile Money (JulyPay)" />
        </AnimatedReveal>

        <AnimatedReveal delay={0.2} className="mt-8 flex flex-col gap-4">
          {order.items.map((item) => (
            <div
              key={item.bookId}
              className="flex items-center gap-4 rounded border border-accent-subtle bg-surface-container-low p-4 text-left"
            >
              <BookOpen className="text-primary" size={28} />
              <div className="flex-1">
                <p className="font-display text-on-surface">{item.title}</p>
                <p className="font-body text-sm text-outline">{item.author} • Digital Edition</p>
              </div>
              <a
                href={`/api/download/${order.id}/${item.bookId}`}
                className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 font-body text-label-md uppercase tracking-wide text-on-primary hover:bg-primary-container"
              >
                <Download size={16} />
                Download
              </a>
            </div>
          ))}
        </AnimatedReveal>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/browse" className="inline-flex items-center gap-2 font-body text-label-md uppercase tracking-wide text-on-surface-variant hover:text-primary">
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 font-body text-label-md uppercase tracking-wide text-on-surface-variant hover:text-primary"
          >
            <Printer size={16} />
            Print Receipt
          </button>
        </div>
      </div>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-body text-label-md uppercase tracking-wide text-outline">{label}</p>
      <p className="mt-1 font-display text-on-surface">{value}</p>
    </div>
  );
}
