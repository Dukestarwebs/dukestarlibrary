import { Suspense } from 'react';
import { getAllBooks } from '@/lib/data/books';
import BookCard from '@/components/BookCard';
import BrowseFilters from '@/components/BrowseFilters';
import AnimatedReveal from '@/components/AnimatedReveal';

export const revalidate = 30;

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: { genre?: string; sort?: string; q?: string };
}) {
  let books = await getAllBooks();

  if (searchParams.genre) {
    books = books.filter((b) => b.genre.toLowerCase() === searchParams.genre!.toLowerCase());
  }
  if (searchParams.q) {
    const q = searchParams.q.toLowerCase();
    books = books.filter(
      (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
  }
  if (searchParams.sort === 'price-asc') books.sort((a, b) => a.priceUGX - b.priceUGX);
  if (searchParams.sort === 'price-desc') books.sort((a, b) => b.priceUGX - a.priceUGX);
  if (searchParams.sort === 'newest' || !searchParams.sort) books.sort((a, b) => b.createdAt - a.createdAt);

  return (
    <main className="px-5 py-16 md:px-16">
      <div className="mx-auto max-w-container">
        <AnimatedReveal>
          <p className="font-body text-label-md uppercase tracking-wide text-primary">The Curated Collection</p>
          <h1 className="mt-2 font-display text-headline-md text-on-surface">Timeless Intellectual Treasures</h1>
          <p className="mt-3 max-w-2xl font-body text-body-md text-on-surface-variant">
            Explore our hand-picked selection of literary masterpieces, meticulously preserved for the discerning
            modern scholar.
          </p>
        </AnimatedReveal>

        <div className="mt-10">
          <Suspense>
            <BrowseFilters />
          </Suspense>
        </div>

        {books.length === 0 ? (
          <p className="mt-16 text-center font-body text-body-md text-outline">
            No volumes match your search yet. Try a different term or category.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {books.map((book, i) => (
              <BookCard key={book.id} book={book} index={i} />
            ))}
          </div>
        )}

        <p className="mt-10 text-center font-body text-sm text-outline">Showing {books.length} volumes</p>
      </div>
    </main>
  );
}
