import { adminDb } from '@/lib/firebase/admin';
import { Book } from '@/lib/types';
import { slugify } from '@/lib/utils';

const COLLECTION = 'books';

export async function getAllBooks(): Promise<Book[]> {
  const snap = await adminDb.collection(COLLECTION).orderBy('createdAt', 'desc').get();
  return snap.docs.map((d) => d.data() as Book);
}

export async function getFeaturedBooks(limit = 6): Promise<Book[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where('featured', '==', true)
    .limit(limit)
    .get();
  return snap.docs.map((d) => d.data() as Book);
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  const snap = await adminDb.collection(COLLECTION).where('slug', '==', slug).limit(1).get();
  if (snap.empty) return null;
  return snap.docs[0].data() as Book;
}

export async function getBookById(id: string): Promise<Book | null> {
  const doc = await adminDb.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return null;
  return doc.data() as Book;
}

export async function getBooksByGenre(genre: string): Promise<Book[]> {
  const snap = await adminDb.collection(COLLECTION).where('genre', '==', genre).get();
  return snap.docs.map((d) => d.data() as Book);
}

export async function createBook(
  input: Omit<Book, 'id' | 'slug' | 'createdAt' | 'updatedAt'> & { slug?: string }
): Promise<Book> {
  const ref = adminDb.collection(COLLECTION).doc();
  const now = Date.now();
  const book: Book = {
    ...input,
    id: ref.id,
    slug: input.slug ? slugify(input.slug) : slugify(`${input.title}-${ref.id.slice(0, 6)}`),
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(book);
  return book;
}

export async function updateBook(id: string, updates: Partial<Book>): Promise<void> {
  await adminDb
    .collection(COLLECTION)
    .doc(id)
    .update({ ...updates, updatedAt: Date.now() });
}

export async function deleteBook(id: string): Promise<void> {
  await adminDb.collection(COLLECTION).doc(id).delete();
}
