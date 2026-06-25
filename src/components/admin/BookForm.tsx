'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, FileText } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Book } from '@/lib/types';

const GENRES = ['Philosophy', 'Political Science', 'Military Strategy', 'Classical History', 'Classics', 'History', 'Poetry'];
const BADGES = ['', 'New Release', 'Limited Edition', 'Bestseller'];

export default function BookForm({ initial }: { initial?: Book }) {
  const { getToken } = useAuth();
  const router = useRouter();
  const isEdit = !!initial;

  const [title, setTitle] = useState(initial?.title || '');
  const [author, setAuthor] = useState(initial?.author || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [genre, setGenre] = useState(initial?.genre || GENRES[0]);
  const [priceUGX, setPriceUGX] = useState(initial?.priceUGX?.toString() || '');
  const [compareAtPriceUGX, setCompareAtPriceUGX] = useState(initial?.compareAtPriceUGX?.toString() || '');
  const [badge, setBadge] = useState(initial?.badge || '');
  const [featured, setFeatured] = useState(initial?.featured || false);

  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl || '');
  const [fileKey, setFileKey] = useState(initial?.fileKey || '');
  const [fileFormat, setFileFormat] = useState(initial?.fileFormat || 'pdf');
  const [coverUploading, setCoverUploading] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function uploadCover(file: File) {
    setCoverUploading(true);
    setError('');
    try {
      const token = await getToken();
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/admin/upload-cover', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCoverUrl(data.url);
    } catch (err: any) {
      setError(err.message || 'Cover upload failed.');
    } finally {
      setCoverUploading(false);
    }
  }

  async function uploadFile(file: File) {
    setFileUploading(true);
    setError('');
    try {
      const token = await getToken();
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/admin/upload-file', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFileKey(data.fileKey);
      setFileFormat(data.fileFormat);
    } catch (err: any) {
      setError(err.message || 'File upload failed.');
    } finally {
      setFileUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!coverUrl) return setError('Please upload a cover image.');
    if (!fileKey) return setError('Please upload the book file (PDF/EPUB).');

    setSaving(true);
    const token = await getToken();
    const payload = {
      title,
      author,
      description,
      genre,
      priceUGX: Number(priceUGX),
      compareAtPriceUGX: compareAtPriceUGX ? Number(compareAtPriceUGX) : undefined,
      badge: badge || null,
      featured,
      coverUrl,
      fileKey,
      fileFormat,
    };

    const res = await fetch(isEdit ? `/api/admin/books/${initial!.id}` : '/api/admin/books', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) return setError(data.error || 'Could not save book.');
    router.push('/admin/books');
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2 flex flex-col gap-5 rounded border border-accent-subtle bg-surface-container-low p-6">
        <Field label="Title" value={title} onChange={setTitle} required />
        <Field label="Author" value={author} onChange={setAuthor} required />
        <label className="flex flex-col gap-1.5">
          <span className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={5}
            className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">Genre</span>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">Badge</span>
            <select
              value={badge || ''}
              onChange={(e) => setBadge(e.target.value)}
              className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            >
              {BADGES.map((b) => (
                <option key={b} value={b}>
                  {b || 'None'}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Price (UGX)" value={priceUGX} onChange={setPriceUGX} type="number" required />
          <Field label="Compare-at Price (UGX)" value={compareAtPriceUGX} onChange={setCompareAtPriceUGX} type="number" />
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-primary" />
          <span className="font-body text-sm text-on-surface-variant">Feature on homepage</span>
        </label>
      </div>

      <div className="flex flex-col gap-6">
        <div className="rounded border border-accent-subtle bg-surface-container-low p-6">
          <h3 className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">Cover Image</h3>
          {coverUrl && (
            <img src={coverUrl} alt="Cover preview" className="mt-3 aspect-[3/4] w-full rounded object-cover" />
          )}
          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-accent-subtle py-3 font-body text-sm text-on-surface-variant hover:border-primary">
            <UploadCloud size={16} />
            {coverUploading ? 'Uploading…' : coverUrl ? 'Replace Cover' : 'Upload Cover'}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])}
            />
          </label>
        </div>

        <div className="rounded border border-accent-subtle bg-surface-container-low p-6">
          <h3 className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">Book File (PDF/EPUB)</h3>
          {fileKey && (
            <p className="mt-3 flex items-center gap-2 font-body text-sm text-on-surface">
              <FileText size={16} className="text-primary" />
              {fileKey.split('/').pop()}
            </p>
          )}
          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-accent-subtle py-3 font-body text-sm text-on-surface-variant hover:border-primary">
            <UploadCloud size={16} />
            {fileUploading ? 'Uploading…' : fileKey ? 'Replace File' : 'Upload File'}
            <input
              type="file"
              accept=".pdf,.epub"
              hidden
              onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])}
            />
          </label>
          <p className="mt-2 font-body text-xs text-outline">Stored in Cloudflare R2. Never exposed publicly.</p>
        </div>

        {error && <p className="font-body text-sm text-error">{error}</p>}

        <button
          type="submit"
          disabled={saving || coverUploading || fileUploading}
          className="rounded bg-primary py-3 font-body text-label-md uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
        >
          {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Publish Book'}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-body text-label-md uppercase tracking-wide text-on-surface-variant">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
      />
    </label>
  );
}
