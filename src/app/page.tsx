import Link from 'next/link';
import { ArrowRight, MessageCircle, GraduationCap, Zap, ShieldCheck, Quote } from 'lucide-react';
import { getFeaturedBooks, getAllBooks } from '@/lib/data/books';
import BookCard from '@/components/BookCard';
import AnimatedReveal from '@/components/AnimatedReveal';
import { Chip } from '@/components/ui';
import NewsletterForm from '@/components/NewsletterForm';

export const revalidate = 60;

const CATEGORIES = ['Philosophy', 'Classics', 'History', 'Poetry'];

const TESTIMONIALS = [
  {
    quote:
      "Dukestar Library has transformed my reading experience. The curation is impeccable, and the digital formatting is the finest I've encountered. It's truly a luxury service for the modern scholar.",
    name: 'Arthur Pendragon',
    role: 'Independent Researcher',
  },
  {
    quote:
      'The ease of access to such rare and high-quality editions is unparalleled. I appreciate the aesthetic attention to detail; it makes every digital purchase feel like a physical acquisition.',
    name: 'Elena Vance',
    role: 'Cultural Historian',
  },
];

export default async function HomePage() {
  let featured = await getFeaturedBooks(8);
  if (featured.length === 0) {
    // Fallback while the catalog is still empty so the page never looks broken
    featured = (await getAllBooks()).slice(0, 8);
  }

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-accent-subtle bg-gradient-to-b from-surface-container-low to-background px-5 py-24 md:px-16 md:py-32">
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto max-w-container">
          <AnimatedReveal>
            <Chip>New Arrival: The Stoic Collection</Chip>
          </AnimatedReveal>
          <AnimatedReveal delay={0.1}>
            <h1 className="mt-6 max-w-3xl font-display text-display-lg-mobile text-on-surface md:text-display-lg">
              Premium Knowledge. <br /> Instant Access.
            </h1>
          </AnimatedReveal>
          <AnimatedReveal delay={0.2}>
            <p className="mt-6 max-w-xl font-body text-body-lg text-on-surface-variant">
              Elevate your intellectual horizon with the world&apos;s most prestigious digital library. Curated
              philosophy, history, and timeless classics delivered with effortless sophistication.
            </p>
          </AnimatedReveal>
          <AnimatedReveal delay={0.3}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/browse"
                className="group inline-flex items-center gap-2 rounded bg-primary px-6 py-3 font-body text-label-md uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-container"
              >
                Browse Books
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '256700000000'}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded border border-primary px-6 py-3 font-body text-label-md uppercase tracking-wide text-on-surface transition-colors hover:border-2"
              >
                <MessageCircle size={16} />
                Contact on WhatsApp
              </a>
            </div>
          </AnimatedReveal>
        </div>
      </section>

      {/* Feature pillars */}
      <section className="px-5 py-section-gap md:px-16">
        <div className="mx-auto grid max-w-container gap-10 md:grid-cols-3">
          {[
            { icon: GraduationCap, title: 'Luxury Curation', body: 'Every title is hand-selected for its intellectual value and enduring relevance to the discerning reader.' },
            { icon: Zap, title: 'Instant Delivery', body: 'Zero wait time. Purchase and receive your premium digital editions immediately to your favorite device.' },
            { icon: ShieldCheck, title: 'Secure Access', body: 'Industry-leading encryption ensures your private collection and transactions remain exclusively yours.' },
          ].map((f, i) => (
            <AnimatedReveal key={f.title} delay={i * 0.1} className="flex flex-col items-start gap-4">
              <f.icon className="text-primary" size={28} strokeWidth={1.25} />
              <h3 className="font-display text-headline-sm text-on-surface">{f.title}</h3>
              <p className="font-body text-body-md text-on-surface-variant">{f.body}</p>
            </AnimatedReveal>
          ))}
        </div>
      </section>

      {/* Featured collections */}
      <section className="px-5 py-section-gap md:px-16">
        <div className="mx-auto max-w-container">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <AnimatedReveal>
              <h2 className="font-display text-headline-md text-on-surface">Featured Collections</h2>
              <p className="mt-2 max-w-lg font-body text-body-md text-on-surface-variant">
                Curated masterpieces for the modern intellectual. These titles represent the pinnacle of our
                current collection.
              </p>
            </AnimatedReveal>
            <Link
              href="/browse"
              className="inline-flex items-center gap-1 font-body text-label-md uppercase tracking-wide text-primary hover:underline"
            >
              View All Books <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {featured.map((book, i) => (
              <BookCard key={book.id} book={book} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-5 py-section-gap md:px-16">
        <div className="mx-auto max-w-container">
          <AnimatedReveal>
            <h2 className="font-display text-headline-md text-on-surface">Curated Categories</h2>
          </AnimatedReveal>
          <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {CATEGORIES.map((cat, i) => (
              <AnimatedReveal key={cat} delay={i * 0.08}>
                <Link
                  href={`/browse?genre=${encodeURIComponent(cat)}`}
                  className="group flex aspect-square flex-col items-center justify-center gap-2 rounded border border-accent-subtle bg-surface-container-low transition-colors hover:border-primary"
                >
                  <span className="font-body text-label-md uppercase tracking-wide text-outline group-hover:text-primary">
                    Explore
                  </span>
                  <span className="font-display text-xl text-on-surface">{cat}</span>
                </Link>
              </AnimatedReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-surface-container-lowest px-5 py-section-gap md:px-16">
        <div className="mx-auto max-w-container">
          <AnimatedReveal>
            <h2 className="font-display text-headline-md text-on-surface">Discerning Voices</h2>
          </AnimatedReveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <AnimatedReveal
                key={t.name}
                delay={i * 0.1}
                className="rounded border border-accent-subtle bg-surface-container-low p-8"
              >
                <Quote className="text-primary" size={28} />
                <p className="mt-4 font-display text-lg italic text-on-surface">&ldquo;{t.quote}&rdquo;</p>
                <p className="mt-6 font-body text-sm font-semibold text-on-surface">{t.name}</p>
                <p className="font-body text-sm text-outline">{t.role}</p>
              </AnimatedReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="px-5 py-section-gap md:px-16">
        <AnimatedReveal className="mx-auto max-w-2xl rounded border border-accent-subtle bg-surface-container-low p-10 text-center">
          <h2 className="font-display text-headline-md text-on-surface">Join the Circle</h2>
          <p className="mt-3 font-body text-body-md text-on-surface-variant">
            Receive exclusive updates on new additions to our collection and limited edition digital releases.
          </p>
          <NewsletterForm />
          <p className="mt-3 font-body text-xs text-outline">Privacy is our highest priority. We never share your data.</p>
        </AnimatedReveal>
      </section>
    </main>
  );
}
