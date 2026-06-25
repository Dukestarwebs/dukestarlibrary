'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import AnimatedReveal from '@/components/AnimatedReveal';

export default function SignupPage() {
  const { signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await signUp(name, email, password);
      router.push('/account');
    } catch (err: any) {
      setError(err?.message?.includes('email-already-in-use') ? 'That email is already registered.' : 'Could not create your account.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError('');
    try {
      await signInWithGoogle();
      router.push('/account');
    } catch {
      setError('Google sign-in failed. Please try again.');
    }
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <AnimatedReveal className="w-full max-w-md rounded border border-accent-subtle bg-surface-container-low p-8">
        <h1 className="font-display text-headline-sm text-on-surface">Join the Circle</h1>
        <p className="mt-2 font-body text-sm text-on-surface-variant">
          Create your account to begin your collection.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <Field label="Full Name" type="text" value={name} onChange={setName} required />
          <Field label="Email Address" type="email" value={email} onChange={setEmail} required />
          <Field label="Password" type="password" value={password} onChange={setPassword} required />
          {error && <p className="font-body text-sm text-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded bg-primary py-3 font-body text-label-md uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <hr className="flex-1 border-accent-subtle" />
          <span className="font-body text-xs uppercase text-outline">or</span>
          <hr className="flex-1 border-accent-subtle" />
        </div>

        <button
          onClick={handleGoogle}
          className="w-full rounded border border-accent-subtle py-3 font-body text-label-md uppercase tracking-wide text-on-surface transition-colors hover:border-primary"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center font-body text-sm text-on-surface-variant">
          Already have an account?{' '}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </AnimatedReveal>
    </main>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  required,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border-b border-primary bg-surface-container-lowest px-3 py-2.5 font-body text-body-md text-on-surface focus:outline-none"
      />
    </label>
  );
}
