import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { getAllBooks, createBook } from '@/lib/data/books';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });
  const books = await getAllBooks();
  return NextResponse.json({ books });
}

export async function POST(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });

  const body = await req.json();
  const required = ['title', 'author', 'description', 'coverUrl', 'fileKey', 'fileFormat', 'priceUGX', 'genre'];
  for (const field of required) {
    if (body[field] === undefined || body[field] === '') {
      return NextResponse.json({ error: `Missing field: ${field}` }, { status: 400 });
    }
  }

  const book = await createBook({
    title: body.title,
    author: body.author,
    description: body.description,
    longDescription: body.longDescription || '',
    coverUrl: body.coverUrl,
    fileKey: body.fileKey,
    fileFormat: body.fileFormat,
    fileSizeBytes: body.fileSizeBytes,
    priceUGX: Number(body.priceUGX),
    compareAtPriceUGX: body.compareAtPriceUGX ? Number(body.compareAtPriceUGX) : undefined,
    genre: body.genre,
    tags: body.tags || [],
    badge: body.badge || null,
    rating: body.rating ?? 0,
    ratingCount: body.ratingCount ?? 0,
    pageCount: body.pageCount,
    publishedYear: body.publishedYear,
    featured: !!body.featured,
    slug: body.slug,
  });

  return NextResponse.json({ book });
}
