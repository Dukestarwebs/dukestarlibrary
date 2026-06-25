import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { getBookById, updateBook, deleteBook } from '@/lib/data/books';
import { deleteCoverImage } from '@/lib/blob';
import { deleteBookFile } from '@/lib/r2';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });
  const book = await getBookById(params.id);
  if (!book) return NextResponse.json({ error: 'Book not found.' }, { status: 404 });
  return NextResponse.json({ book });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });

  const updates = await req.json();
  delete updates.id;
  delete updates.createdAt;
  await updateBook(params.id, updates);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });

  const book = await getBookById(params.id);
  if (book) {
    await deleteBook(params.id);
    await Promise.allSettled([
      book.coverUrl ? deleteCoverImage(book.coverUrl) : Promise.resolve(),
      book.fileKey ? deleteBookFile(book.fileKey) : Promise.resolve(),
    ]);
  }
  return NextResponse.json({ ok: true });
}
