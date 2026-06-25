import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

export const metadata: Metadata = {
  title: 'Dukestar Library | Premium Knowledge. Instant Access.',
  description:
    "Elevate your intellectual horizon with the world's most prestigious digital library. Curated philosophy, history, and timeless classics delivered with effortless sophistication.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-body bg-background text-on-background antialiased">
        <AuthProvider>
          <Navbar />
          {children}
          <Footer />
          <CartDrawer />
        </AuthProvider>
      </body>
    </html>
  );
}
