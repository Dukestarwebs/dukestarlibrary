'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Wallet, CreditCard } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { formatUGX } from '@/lib/utils';
import AnimatedReveal from '@/components/AnimatedReveal';

const CHANNELS = [
  { id: 'mtn', label: 'MTN Mobile Money', icon: Wallet },
  { id: 'airtel', label: 'Airtel Money', icon: CreditCard },
];

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const { user, loading, getToken } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [channel, setChannel] = useState('mtn');
  const [couponCode, setCouponCode] = useState('');
  const [discountUGX, setDiscountUGX] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) setName(user.displayName || '');
  }, [user]);

  if (!loading && !user) {
    return (
      <main className="px-5 py-24 text-center">
        <h1 className="font-display text-headline-sm text-on-surface">Please sign in to check out</h1>
        <p className="mt-3 font-body text-on-surface-variant">
          Your collection is waiting. Sign in or create an account to complete your purchase.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded bg-primary px-6 py-3 font-body text-label-md uppercase tracking-wide text-on-primary hover:bg-primary-container"
        >
          Sign In
        </Link>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="px-5 py-24 text-center">
        <h1 className="font-display text-headline-sm text-on-surface">Your collection is empty</h1>
        <Link
          href="/browse"
          className="mt-6 inline-block rounded bg-primary px-6 py-3 font-body text-label-md uppercase tracking-wide text-on-primary hover:bg-primary-container"
        >
          Browse the Catalog
        </Link>
      </main>
    );
  }

  async function applyCoupon() {
    setCouponMessage('');
    if (!couponCode) return;
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode, subtotalUGX: subtotal() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDiscountUGX(0);
      setCouponMessage(data.error || 'Invalid coupon.');
      return;
    }
    setDiscountUGX(data.discountUGX);
    setCouponMessage(`Coupon ${data.code} applied.`);
  }

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const token = await getToken();
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
          couponCode: couponCode || undefined,
          customerName: name,
          customerPhone: phone,
          channel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Payment could not be started. Please try again.');
        setSubmitting(false);
        return;
      }
      clear();
      router.push(`/checkout/success?orderId=${data.orderId}`);
    } catch {
      setError('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  const total = Math.max(0, subtotal() - discountUGX);

  return (
    <main className="px-5 py-12 md:px-16">
      <div className="mx-auto max-w-container">
        <Link href="/browse" className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-primary">
          <ArrowLeft size={16} />
          Return to Collection
        </Link>

        <AnimatedReveal>
          <h1 className="mt-6 font-display text-headline-md text-on-surface">Finalize Your Acquisition</h1>
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            Enter your details to gain immediate access to the digital archives.
          </p>
        </AnimatedReveal>

        <form onSubmit={handlePay} className="mt-10 grid gap-10 md:grid-cols-3">
          <div className="md:col-span-2">
            <AnimatedReveal className="rounded border border-accent-subtle bg-surface-container-low p-6">
              <h2 className="font-display text-headline-sm text-on-surface">Identity Details</h2>
              <div className="mt-5 flex flex-col gap-4">
                <Field label="Full Name" value={name} onChange={setName} required />
                <Field label="Email Address" value={user?.email || ''} onChange={() => {}} disabled />
                <Field label="Phone Number" value={phone} onChange={setPhone} placeholder="07XXXXXXXX" required />
              </div>
            </AnimatedReveal>

            <AnimatedReveal delay={0.1} className="mt-8 rounded border border-accent-subtle bg-surface-container-low p-6">
              <h2 className="font-display text-headline-sm text-on-surface">Payment Architecture</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {CHANNELS.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setChannel(c.id)}
                    className={`flex items-center gap-3 rounded border p-4 text-left transition-colors ${
                      channel === c.id ? 'border-primary bg-surface-container-high' : 'border-accent-subtle'
                    }`}
                  >
                    <c.icon className="text-primary" size={22} />
                    <div>
                      <p className="font-body text-body-md text-on-surface">{c.label}</p>
                      <p className="font-body text-xs text-outline">Processed via Julypay</p>
                    </div>
                  </button>
                ))}
              </div>
            </AnimatedReveal>
          </div>

          <AnimatedReveal delay={0.15} className="h-fit rounded border border-accent-subtle bg-surface-container-low p-6">
            <h2 className="font-display text-headline-sm text-on-surface">Summary</h2>
            <ul className="mt-5 flex flex-col gap-4">
              {items.map((item) => (
                <li key={item.bookId} className="flex gap-3">
                  <div className="relative h-16 w-12 flex-shrink-0 overflow-hidden rounded bg-surface-container">
                    {item.coverUrl && <Image src={item.coverUrl} alt={item.title} fill className="object-cover" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-display text-sm text-on-surface">{item.title}</p>
                    <p className="font-body text-xs text-outline">Qty {item.quantity}</p>
                  </div>
                  <span className="font-body text-sm text-primary">{formatUGX(item.priceUGX * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex gap-2">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon Code"
                className="flex-1 rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="rounded border border-primary px-4 py-2 font-body text-label-md uppercase text-on-surface hover:bg-primary hover:text-on-primary"
              >
                Apply
              </button>
            </div>
            {couponMessage && <p className="mt-2 font-body text-xs text-on-surface-variant">{couponMessage}</p>}

            <div className="mt-6 flex flex-col gap-2 border-t border-accent-subtle pt-4 font-body text-sm">
              <Row label="Original Price" value={formatUGX(subtotal())} />
              <Row label="Discount" value={`- ${formatUGX(discountUGX)}`} />
              <Row label="Final Price" value={formatUGX(total)} bold />
            </div>

            {error && <p className="mt-4 font-body text-sm text-error">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded bg-primary py-3 font-body text-label-md uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
            >
              {submitting ? 'Sending prompt to your phone…' : 'Send Payment Prompt'}
              <ArrowRight size={16} />
            </button>
            <p className="mt-3 text-center font-body text-xs text-outline">
              Encrypted Transaction • Powered by Julypay Secure Node
            </p>
          </AnimatedReveal>
        </form>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  disabled,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        className="border-b border-primary bg-surface-container-lowest px-3 py-2.5 font-body text-body-md text-on-surface focus:outline-none disabled:opacity-60"
      />
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? 'font-semibold text-on-surface' : 'text-on-surface-variant'}`}>
      <span>{label}</span>
      <span className={bold ? 'text-primary' : ''}>{value}</span>
    </div>
  );
}
