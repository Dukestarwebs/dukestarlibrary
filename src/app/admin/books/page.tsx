'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Book } from '@/lib/types';
import { formatUGX } from '@/lib/utils';

export default function AdminBooksPage() {
  const { getToken } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const token = await getToken();
    const res = await fetch('/api/admin/books', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (res.ok) setBooks(data.books);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [getToken]);

  async function handleDelete(id: string) {
    if (!confirm('Delete this book? This also removes its cover and file from storage.')) return;
    const token = await getToken();
    await fetch(`/api/admin/books/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    setBooks((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-headline-md text-on-surface">Books</h1>
        <Link
          href="/admin/books/new"
          className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 font-body text-label-md uppercase tracking-wide text-on-primary hover:bg-primary-container"
        >
          <Plus size={16} />
          Add Book
        </Link>
      </div>

      {loading ? (
        <p className="mt-8 font-body text-on-surface-variant">Loading…</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded border border-accent-subtle">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-surface-container-low">
              <tr className="text-outline">
                <th className="py-3 pl-4">Cover</th>
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Author</th>
                <th className="py-3 pr-4">Genre</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Featured</th>
                <th className="py-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id} className="border-t border-accent-subtle">
                  <td className="py-3 pl-4">
                    <div className="relative h-14 w-10 overflow-hidden rounded bg-surface-container">
                      {book.coverUrl && <Image src={book.coverUrl} alt={book.title} fill className="object-cover" />}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-on-surface">{book.title}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{book.author}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{book.genre}</td>
                  <td className="py-3 pr-4 text-primary">{formatUGX(book.priceUGX)}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{book.featured ? 'Yes' : '—'}</td>
                  <td className="py-3 pr-4 text-right">
                    <div className="flex justify-end gap-3">
                      <Link href={`/admin/books/${book.id}/edit`} className="text-on-surface-variant hover:text-primary">
                        <Pencil size={16} />
                      </Link>
                      <button onClick={() => handleDelete(book.id)} className="text-on-surface-variant hover:text-error">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {books.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-outline">
                    No books yet. Add your first one.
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
