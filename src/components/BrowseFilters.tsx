'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { useState } from 'react';

const GENRES = ['All Books', 'Philosophy', 'Political Science', 'Military Strategy', 'Classical History', 'Classics', 'History', 'Poetry'];
const SORTS = [
  { value: 'newest', label: 'Sort: Newest' },
  { value: 'price-asc', label: 'Sort: Price Low to High' },
  { value: 'price-desc', label: 'Sort: Price High to Low' },
];

export default function BrowseFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'All Books') params.set(key, value);
    else params.delete(key);
    router.push(`/browse?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setParam('q', query);
        }}
        className="relative w-full max-w-md"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" size={18} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the catalog…"
          className="w-full rounded border border-accent-subtle bg-surface-container-lowest py-2.5 pl-10 pr-4 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
        />
      </form>

      <div className="flex flex-wrap items-center gap-3">
        <select
          defaultValue={searchParams.get('genre') || 'All Books'}
          onChange={(e) => setParam('genre', e.target.value)}
          className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
        >
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <select
          defaultValue={searchParams.get('sort') || 'newest'}
          onChange={(e) => setParam('sort', e.target.value)}
          className="rounded border border-accent-subtle bg-surface-container-lowest px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
