'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, BookText, Receipt, Tag, Users, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const LINKS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/books', label: 'Books', icon: BookText },
  { href: '/admin/orders', label: 'Sales', icon: Receipt },
  { href: '/admin/coupons', label: 'Coupons', icon: Tag },
  { href: '/admin/customers', label: 'Customers', icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.push('/login');
  }, [loading, user, isAdmin, router]);

  if (loading || !user || !isAdmin) {
    return <main className="px-5 py-24 text-center font-body text-on-surface-variant">Checking access…</main>;
  }

  return (
    <div className="mx-auto flex max-w-container gap-8 px-5 py-10 md:px-16">
      <aside className="hidden w-56 flex-shrink-0 flex-col gap-1 md:flex">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-primary">
          <ArrowLeft size={16} />
          Back to Site
        </Link>
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded px-4 py-2.5 font-body text-sm transition-colors ${
                active ? 'bg-surface-container-high text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </aside>
      <div className="flex-1">{children}</div>
    </div>
  );
}
