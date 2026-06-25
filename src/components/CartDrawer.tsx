'use client';

import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { formatUGX } from '@/lib/utils';

export default function CartDrawer() {
  const { items, isOpen, close, removeItem, updateQuantity, subtotal } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60"
            onClick={close}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-surface-container-low shadow-gold-modal"
          >
            <div className="flex items-center justify-between border-b border-accent-subtle px-6 py-5">
              <h2 className="font-display text-xl font-semibold text-on-surface">Your Collection</h2>
              <button onClick={close} aria-label="Close cart" className="text-on-surface-variant hover:text-primary">
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <p className="mt-12 text-center font-body text-sm text-outline">
                  Your collection is empty. Browse the catalog to begin.
                </p>
              ) : (
                <ul className="flex flex-col gap-5">
                  {items.map((item) => (
                    <li key={item.bookId} className="flex gap-4">
                      <div className="relative h-24 w-16 flex-shrink-0 overflow-hidden rounded bg-surface-container">
                        {item.coverUrl && (
                          <Image src={item.coverUrl} alt={item.title} fill className="object-cover" />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col">
                        <h3 className="font-display text-base text-on-surface">{item.title}</h3>
                        <p className="font-body text-sm text-outline">{item.author}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded border border-accent-subtle">
                            <button
                              className="p-1.5 text-on-surface-variant hover:text-primary"
                              onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="font-body text-sm text-on-surface">{item.quantity}</span>
                            <button
                              className="p-1.5 text-on-surface-variant hover:text-primary"
                              onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <span className="font-body text-price-tag text-primary">
                            {formatUGX(item.priceUGX * item.quantity)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.bookId)}
                        aria-label="Remove item"
                        className="self-start text-outline hover:text-error"
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-accent-subtle px-6 py-5">
                <div className="mb-4 flex items-center justify-between font-body text-body-lg text-on-surface">
                  <span>Subtotal</span>
                  <span className="text-primary">{formatUGX(subtotal())}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={close}
                  className="block w-full rounded bg-primary py-3 text-center font-body text-label-md uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-container"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
