'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Book } from '@/lib/types';
import BookForm from '@/components/admin/BookForm';

export default function EditBookPage() {
  const { id } = useParams<{ id: string }>();
  const { getToken } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const res = await fetch(`/api/admin/books/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) return setNotFound(true);
      const data = await res.json();
      setBook(data.book);
    })();
  }, [id, getToken]);

  if (notFound) return <p className="font-body text-on-surface-variant">Book not found.</p>;
  if (!book) return <p className="font-body text-on-surface-variant">Loading…</p>;

  return (
    <div>
      <h1 className="font-display text-headline-md text-on-surface">Edit Book</h1>
      <BookForm initial={book} />
    </div>
  );
}
