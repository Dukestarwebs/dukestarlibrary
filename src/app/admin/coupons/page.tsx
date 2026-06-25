'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Coupon } from '@/lib/types';

export default function AdminCouponsPage() {
  const { getToken } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState('');
  const [maxRedemptions, setMaxRedemptions] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    const token = await getToken();
    const res = await fetch('/api/admin/coupons', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (res.ok) setCoupons(data.coupons);
  }

  useEffect(() => {
    load();
  }, [getToken]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const token = await getToken();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        code,
        type,
        value: Number(value),
        maxRedemptions: maxRedemptions ? Number(maxRedemptions) : null,
        active: true,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) return setError(data.error || 'Could not create coupon.');
    setCode('');
    setValue('');
    setMaxRedemptions('');
    setShowForm(false);
    load();
  }

  async function toggleActive(coupon: Coupon) {
    const token = await getToken();
    await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ active: !coupon.active }),
    });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this coupon?')) return;
    const token = await getToken();
    await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-headline-md text-on-surface">Coupons</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 font-body text-label-md uppercase tracking-wide text-on-primary hover:bg-primary-container"
        >
          <Plus size={16} />
          New Coupon
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mt-6 grid gap-4 rounded border border-accent-subtle bg-surface-container-low p-6 sm:grid-cols-4">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CODE"
            required
            className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2 font-body text-sm uppercase text-on-surface focus:border-primary focus:outline-none"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'percent' | 'fixed')}
            className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="percent">% Off</option>
            <option value="fixed">Fixed UGX Off</option>
          </select>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Value"
            required
            className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
          />
          <input
            type="number"
            value={maxRedemptions}
            onChange={(e) => setMaxRedemptions(e.target.value)}
            placeholder="Max Uses (optional)"
            className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
          />
          {error && <p className="col-span-4 font-body text-sm text-error">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="col-span-4 rounded bg-primary py-2 font-body text-label-md uppercase tracking-wide text-on-primary hover:bg-primary-container disabled:opacity-60"
          >
            {saving ? 'Creating…' : 'Create Coupon'}
          </button>
        </form>
      )}

      <div className="mt-8 overflow-x-auto rounded border border-accent-subtle">
        <table className="w-full text-left font-body text-sm">
          <thead className="bg-surface-container-low">
            <tr className="text-outline">
              <th className="py-3 pl-4">Code</th>
              <th className="py-3 pr-4">Discount</th>
              <th className="py-3 pr-4">Redeemed</th>
              <th className="py-3 pr-4">Active</th>
              <th className="py-3 pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-t border-accent-subtle">
                <td className="py-3 pl-4 font-semibold text-on-surface">{c.code}</td>
                <td className="py-3 pr-4 text-on-surface-variant">
                  {c.type === 'percent' ? `${c.value}%` : `UGX ${c.value.toLocaleString()}`}
                </td>
                <td className="py-3 pr-4 text-on-surface-variant">
                  {c.timesRedeemed}
                  {c.maxRedemptions ? ` / ${c.maxRedemptions}` : ''}
                </td>
                <td className="py-3 pr-4">
                  <button onClick={() => toggleActive(c)} className={c.active ? 'text-primary' : 'text-outline'}>
                    {c.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="py-3 pr-4 text-right">
                  <button onClick={() => handleDelete(c.id)} className="text-on-surface-variant hover:text-error">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-outline">
                  No coupons yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
