/**
 * Seeds Firestore with a starter catalog so the site isn't empty on first run.
 *
 *   npm run seed
 *
 * Note: these entries use placeholder cover images and a placeholder fileKey
 * (no real R2 file). Replace them from /admin/books once you've uploaded your
 * real covers and PDFs/EPUBs - or just delete these and add your own.
 */
import { adminDb } from '../src/lib/firebase/admin';
import { slugify } from '../src/lib/utils';

const books = [
  {
    title: 'Meditations',
    author: 'Marcus Aurelius',
    description:
      'The private journal of a Roman emperor, distilled into a timeless guide to Stoic philosophy, self-discipline, and inner peace.',
    genre: 'Philosophy',
    priceUGX: 45000,
    badge: 'Bestseller',
    featured: true,
    coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80',
  },
  {
    title: 'Beyond Good and Evil',
    author: 'Friedrich Nietzsche',
    description:
      'A radical critique of traditional morality and philosophy, challenging readers to question the foundations of their values.',
    genre: 'Philosophy',
    priceUGX: 52000,
    featured: true,
    coverUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&q=80',
  },
  {
    title: 'The Republic',
    author: 'Plato',
    description:
      'A foundational work of Western philosophy exploring justice, the ideal state, and the nature of the human soul.',
    genre: 'Political Science',
    priceUGX: 48000,
    featured: true,
    coverUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80',
  },
  {
    title: 'The Art of War',
    author: 'Sun Tzu',
    description:
      'An ancient treatise on strategy and tactics, as relevant to modern leadership and competition as it was to ancient warfare.',
    genre: 'Military Strategy',
    priceUGX: 39000,
    badge: 'New Release',
    featured: true,
    coverUrl: 'https://images.unsplash.com/photo-1599582909646-6d6ea2c0a76e?w=800&q=80',
  },
];

async function main() {
  console.log('Seeding books…');
  for (const b of books) {
    const ref = adminDb.collection('books').doc();
    const now = Date.now();
    await ref.set({
      id: ref.id,
      slug: slugify(b.title),
      title: b.title,
      author: b.author,
      description: b.description,
      longDescription: '',
      coverUrl: b.coverUrl,
      fileKey: 'PLACEHOLDER-replace-via-admin-panel',
      fileFormat: 'pdf',
      priceUGX: b.priceUGX,
      genre: b.genre,
      tags: [],
      badge: b.badge || null,
      rating: 4.8,
      ratingCount: 120,
      featured: b.featured || false,
      createdAt: now,
      updatedAt: now,
    });
    console.log(`  + ${b.title}`);
  }

  console.log('Seeding a sample coupon (WELCOME10, 10% off)…');
  const couponRef = adminDb.collection('coupons').doc();
  await couponRef.set({
    id: couponRef.id,
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    active: true,
    maxRedemptions: null,
    timesRedeemed: 0,
    expiresAt: null,
    createdAt: Date.now(),
  });

  console.log('Done.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
