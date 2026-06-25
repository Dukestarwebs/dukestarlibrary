import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Star, BookOpen, Languages, Truck, ShieldCheck } from 'lucide-react';
import { getBookBySlug, getBooksByGenre } from '@/lib/data/books';
import { PriceTag, Chip } from '@/components/ui';
import BookPurchaseActions from '@/components/BookPurchaseActions';
import BookCard from '@/components/BookCard';
import AnimatedReveal from '@/components/AnimatedReveal';

export const revalidate = 60;

export default async function BookDetailPage({ params }: { params: { slug: string } }) {
  const book = await getBookBySlug(params.slug);
  if (!book) notFound();

  const related = (await getBooksByGenre(book.genre)).filter((b) => b.id !== book.id).slice(0, 4);

  return (
    <main className="px-5 py-12 md:px-16">
      <div className="mx-auto max-w-container">
        <nav className="flex items-center gap-2 font-body text-sm text-outline">
          <Link href="/browse" className="hover:text-primary">
            Catalog
          </Link>
          <ChevronRight size={14} />
          <Link href={`/browse?genre=${encodeURIComponent(book.genre)}`} className="hover:text-primary">
            {book.genre}
          </Link>
          <ChevronRight size={14} />
          <span className="text-on-surface">{book.title}</span>
        </nav>

        <div className="mt-10 grid gap-12 md:grid-cols-2">
          <AnimatedReveal className="relative aspect-[3/4] w-full overflow-hidden rounded border border-accent-subtle bg-surface-container">
            {book.coverUrl && (
              <Image src={book.coverUrl} alt={`${book.title} cover`} fill className="object-cover" priority />
            )}
            {book.badge && <Chip className="absolute left-4 top-4">{book.badge}</Chip>}
          </AnimatedReveal>

          <AnimatedReveal delay={0.1} className="flex flex-col gap-5">
            <div>
              <p className="font-body text-label-md uppercase tracking-wide text-primary">{book.genre} Collection</p>
              <h1 className="mt-2 font-display text-headline-md text-on-surface">{book.title}</h1>
              <p className="mt-1 font-body text-body-lg text-on-surface-variant">By {book.author}</p>
            </div>

            {!!book.ratingCount && (
              <div className="flex items-center gap-2">
                <div className="flex text-primary">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} fill={i < Math.round(book.rating || 0) ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <span className="font-body text-sm text-outline">
                  {book.rating?.toFixed(1)} ({book.ratingCount.toLocaleString()} Reviews)
                </span>
              </div>
            )}

            <p className="font-body text-body-md leading-relaxed text-on-surface-variant">{book.description}</p>

            <div className="flex flex-wrap gap-6">
              <span className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant">
                <BookOpen size={18} className="text-primary" />
                {book.fileFormat === 'epub' ? 'EPUB Edition' : 'PDF Edition'}
              </span>
              <span className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant">
                <Languages size={18} className="text-primary" />
                English Translation
              </span>
            </div>

            <PriceTag priceUGX={book.priceUGX} compareAtPriceUGX={book.compareAtPriceUGX} size="lg" />

            <BookPurchaseActions book={book} />

            <div className="mt-2 flex flex-wrap gap-6 border-t border-accent-subtle pt-5">
              <span className="inline-flex items-center gap-2 font-body text-sm text-outline">
                <Truck size={16} />
                Instant Digital Delivery
              </span>
              <span className="inline-flex items-center gap-2 font-body text-sm text-outline">
                <ShieldCheck size={16} />
                Authenticity Guaranteed
              </span>
            </div>
          </AnimatedReveal>
        </div>

        {related.length > 0 && (
          <section className="mt-section-gap">
            <AnimatedReveal>
              <h2 className="font-display text-headline-sm text-on-surface">Related Literary Masterpieces</h2>
              <p className="mt-2 font-body text-body-md text-on-surface-variant">
                Curated companion reads for the {book.genre.toLowerCase()} mind.
              </p>
            </AnimatedReveal>
            <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
              {related.map((b, i) => (
                <BookCard key={b.id} book={b} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
