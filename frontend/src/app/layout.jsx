import '../styles/globals.css';
import { Inter, Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';
import { QuickViewProvider } from '../context/QuickViewContext';
import MainLayout from '../components/layout/MainLayout';
import Toast from '../components/alerts/Toast';
import CartDrawer from '../components/cart/CartDrawer';
import QuickViewModal from '../components/modals/QuickViewModal';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata = {
  title: 'NEXORA — Next-Gen Precision Technology & Digital Commerce',
  description: 'Production-grade enterprise technology storefront built with Next.js 15, PostgreSQL, and MongoDB.',
  keywords: ['nexora', 'technology', 'ecommerce', 'nextjs', 'react', 'audio', 'workstations', 'wearables', 'displays'],
  authors: [{ name: 'NEXORA Engineering Team' }],
  openGraph: {
    title: 'NEXORA — Precision Technology Engineered for Performance',
    description: 'Explore the 2026 collection of high-performance audio, creator hardware, workstations, and displays.',
    siteName: 'NEXORA Enterprise'
  }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#070b14' }
  ]
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable} ${playfair.variable} dark`} suppressHydrationWarning>
      <body className="antialiased font-sans bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors duration-200 selection:bg-teal-500/20 selection:text-teal-400">
        <ThemeProvider>
          <NotificationProvider>
            <AuthProvider>
              <CartProvider>
                <WishlistProvider>
                  <QuickViewProvider>
                    <MainLayout>{children}</MainLayout>
                    <Toast />
                    <CartDrawer />
                    <QuickViewModal />
                  </QuickViewProvider>
                </WishlistProvider>
              </CartProvider>
            </AuthProvider>
          </NotificationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
