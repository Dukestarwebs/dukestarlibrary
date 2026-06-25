'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { Book } from '@/lib/types';
import { PriceTag, Chip } from './ui';
import { useCart } from '@/hooks/useCart';

export default function BookCard({ book, index = 0 }: { book: Book; index?: number }) {
  const addItem = useCart((s) => s.addItem);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      className="group relative flex flex-col overflow-hidden rounded border border-accent-subtle bg-surface-container-low transition-colors duration-300 hover:border-primary"
    >
      <Link href={`/book/${book.slug}`} className="block">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-container">
          {book.coverUrl ? (
            <Image
              src={book.coverUrl}
              alt={`${book.title} cover`}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-outline">No cover</div>
          )}
          {book.badge && (
            <Chip className="absolute left-3 top-3 bg-surface-container-highest/90">{book.badge}</Chip>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              addItem({
                bookId: book.id,
                slug: book.slug,
                title: book.title,
                author: book.author,
                coverUrl: book.coverUrl,
                priceUGX: book.priceUGX,
              });
            }}
            aria-label={`Add ${book.title} to cart`}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-lowest/80 text-on-surface opacity-0 transition-all duration-300 hover:bg-primary hover:text-on-primary group-hover:opacity-100"
          >
            <ShoppingBag size={16} />
          </button>
        </div>
        <div className="flex flex-col items-center gap-1 px-4 py-5 text-center">
          <h3 className="font-display text-lg font-semibold text-on-surface">{book.title}</h3>
          <p className="font-body text-sm text-outline">{book.author}</p>
          <PriceTag priceUGX={book.priceUGX} compareAtPriceUGX={book.compareAtPriceUGX} className="mt-2" />
        </div>
      </Link>
    </motion.div>
  );
}
