'use client';

import { useState } from 'react';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setStatus('done');
      setEmail('');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return <p className="mt-6 font-body text-sm text-primary">You&apos;re on the list. Welcome to the circle.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        className="flex-1 border-b border-primary bg-surface-container-lowest px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:outline-none"
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="rounded bg-primary px-6 py-2.5 font-body text-label-md uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {status === 'loading' ? 'Submitting…' : 'Subscribe'}
      </button>
    </form>
  );
}
