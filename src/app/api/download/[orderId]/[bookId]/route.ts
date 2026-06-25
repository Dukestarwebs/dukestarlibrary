import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedUser } from '@/lib/auth/verify';
import { getOrderById } from '@/lib/data/orders';
import { getBookById } from '@/lib/data/books';
import { getSignedDownloadUrl } from '@/lib/r2';

export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string; bookId: string } }
) {
  const user = await getVerifiedUser(req);
  if (!user) return NextResponse.json({ error: 'Please sign in to download your book.' }, { status: 401 });

  const order = await getOrderById(params.orderId);
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  if (order.customerId !== user.uid) return NextResponse.json({ error: 'Not your order.' }, { status: 403 });
  if (order.status !== 'paid') return NextResponse.json({ error: 'This order has not been paid yet.' }, { status: 402 });

  const purchased = order.items.some((i) => i.bookId === params.bookId);
  if (!purchased) return NextResponse.json({ error: 'This book was not part of that order.' }, { status: 403 });

  const book = await getBookById(params.bookId);
  if (!book) return NextResponse.json({ error: 'Book not found.' }, { status: 404 });

  const url = await getSignedDownloadUrl(book.fileKey, 300);
  return NextResponse.redirect(url);
}
