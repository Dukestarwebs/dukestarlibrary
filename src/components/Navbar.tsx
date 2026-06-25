'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, MessageCircle, Menu, X, User } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import Logo from './Logo';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';

const NAV_LINKS = [
  { label: 'Classics', href: '/browse?genre=Classics' },
  { label: 'Philosophy', href: '/browse?genre=Philosophy' },
  { label: 'History', href: '/browse?genre=History' },
  { label: 'Curated', href: '/browse' },
];

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '256700000000';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const count = useCart((s) => s.count());
  const toggleCart = useCart((s) => s.toggle);
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-accent-subtle bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-container items-center justify-between px-5 py-4 md:px-16">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <span className="font-display text-xl font-semibold text-on-surface">Dukestar Library</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="font-body text-label-md uppercase tracking-wide text-on-surface-variant transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-on-surface-variant transition-colors hover:text-primary md:block"
            aria-label="Contact on WhatsApp"
          >
            <MessageCircle size={22} />
          </a>
          <Link
            href={user ? '/account' : '/login'}
            className="hidden text-on-surface-variant transition-colors hover:text-primary md:block"
            aria-label="Account"
          >
            <User size={22} />
          </Link>
          <button
            onClick={toggleCart}
            className="relative text-on-surface-variant transition-colors hover:text-primary"
            aria-label="Open cart"
          >
            <ShoppingCart size={22} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-on-primary">
                {count}
              </span>
            )}
          </button>
          <button className="text-on-surface-variant md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={24} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col gap-6 bg-surface-container-low p-6 shadow-gold-modal md:hidden"
          >
            <button onClick={() => setMobileOpen(false)} className="self-end text-on-surface" aria-label="Close menu">
              <X size={24} />
            </button>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-display text-xl text-on-surface hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            <hr className="border-accent-subtle" />
            <Link href={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)} className="text-on-surface-variant hover:text-primary">
              {user ? 'My Account' : 'Sign In'}
            </Link>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="text-on-surface-variant hover:text-primary">
              Contact on WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setMobileOpen(false)} />
      )}
    </header>
  );
}
