'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, Bookmark } from 'lucide-react';
import { Book } from '@/lib/types';
import { useCart } from '@/hooks/useCart';

export default function BookPurchaseActions({ book }: { book: Book }) {
  const router = useRouter();
  const addItem = useCart((s) => s.addItem);
  const close = useCart((s) => s.close);

  function addToCart() {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      priceUGX: book.priceUGX,
    });
  }

  function buyNow() {
    addToCart();
    close();
    router.push('/checkout');
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        onClick={buyNow}
        className="inline-flex items-center gap-2 rounded bg-primary px-7 py-3 font-body text-label-md uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-container"
      >
        Buy Now
        <ArrowRight size={16} />
      </button>
      <button
        onClick={addToCart}
        className="inline-flex items-center gap-2 rounded border border-primary px-7 py-3 font-body text-label-md uppercase tracking-wide text-on-surface transition-colors hover:border-2"
      >
        Add to Cart
      </button>
      <button
        className="inline-flex items-center gap-2 font-body text-label-md uppercase tracking-wide text-outline transition-colors hover:text-primary"
        aria-label="Add to wishlist"
      >
        <Bookmark size={16} />
        Wishlist
      </button>
    </div>
  );
}
