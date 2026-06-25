import Link from 'next/link';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-accent-subtle bg-surface-container-lowest">
      <div className="mx-auto grid max-w-container gap-10 px-5 py-16 md:grid-cols-4 md:px-16">
        <div>
          <div className="flex items-center gap-2">
            <Logo className="h-7 w-7" />
            <span className="font-display text-lg font-semibold text-on-surface">Dukestar Library</span>
          </div>
          <p className="mt-3 max-w-xs font-body text-sm text-outline">
            Curating the world&apos;s most profound literature for a digital age of enlightenment. Excellence in
            every page.
          </p>
        </div>

        <FooterColumn
          title="Experience"
          links={[
            { label: 'Our Story', href: '/about' },
            { label: 'Shipping Policy', href: '/policies/shipping' },
            { label: 'Terms of Service', href: '/policies/terms' },
            { label: 'Contact Us', href: '/contact' },
          ]}
        />
        <FooterColumn
          title="Collections"
          links={[
            { label: 'The Enlightenment', href: '/browse?genre=Enlightenment' },
            { label: 'Stoic Classics', href: '/browse?genre=Stoic' },
            { label: 'Ancient Wisdom', href: '/browse?genre=Ancient' },
            { label: 'Modern Theory', href: '/browse?genre=Modern' },
          ]}
        />
        <div>
          <h4 className="font-body text-label-md uppercase tracking-wide text-primary">Newsletter</h4>
          <p className="mt-3 font-body text-sm text-outline">Subscribe to our curated literary salon.</p>
        </div>
      </div>
      <div className="border-t border-accent-subtle px-5 py-6 text-center font-body text-sm text-outline md:px-16">
        © {new Date().getFullYear()} Dukestar Library. The height of digital literary luxury.
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h4 className="font-body text-label-md uppercase tracking-wide text-primary">{title}</h4>
      <ul className="mt-3 flex flex-col gap-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="font-body text-sm text-outline transition-colors hover:text-on-surface">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
