import React from 'react';
import Link from 'next/link';
import Container from './Container';
import { 
  ShieldCheck, 
  RotateCcw, 
  Lock, 
  CreditCard,
  CheckCircle2
} from 'lucide-react';

export default function Footer() {
  const departments = [
    { label: 'Audio & Acoustics', href: '/categories/audio-sound' },
    { label: 'Computing & Laptops', href: '/categories/computing-laptops' },
    { label: 'Smart Wearables', href: '/categories/wearables' },
    { label: 'Visual Displays', href: '/categories/visual-displays' },
    { label: 'Creator Gear', href: '/categories/creator-gear' }
  ];

  const customerCare = [
    { label: 'Track Order', href: '/orders' },
    { label: 'Account Dashboard', href: '/account' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Shopping Cart', href: '/cart' },
    { label: 'Secure Checkout', href: '/checkout' }
  ];

  const trustItems = [
    {
      title: 'Secure Payments',
      description: 'Encrypted Stripe gateway',
      icon: CreditCard
    },
    {
      title: '2-Year Warranty',
      description: 'Official hardware coverage',
      icon: ShieldCheck
    },
    {
      title: '30-Day Returns',
      description: 'Zero restocking fee',
      icon: RotateCcw
    },
    {
      title: 'Protected Checkout',
      description: '256-bit SSL encryption',
      icon: Lock
    }
  ];

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070b14] text-slate-700 dark:text-slate-300 transition-colors duration-200">
      <Container className="py-12 sm:py-16">
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Brand & Tagline (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center font-serif text-2xl font-bold tracking-tight text-slate-900 dark:text-white group">
              NEX<span className="text-teal-600 dark:text-teal-400">ORA</span>
            </Link>

            <p className="text-sm font-semibold text-slate-900 dark:text-slate-200 font-serif">
              Precision technology. Engineered for performance.
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
              Commercial digital commerce platform delivering studio acoustics, precision computing workstations, and next-generation smart hardware.
            </p>
          </div>

          {/* Col 2: Departments (3 Cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider font-display">
              Departments
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              {departments.map((dept) => (
                <li key={dept.href}>
                  <Link 
                    href={dept.href} 
                    className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors inline-block"
                  >
                    {dept.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Customer Care (2.5 Cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider font-display">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              {customerCare.map((item) => (
                <li key={item.href}>
                  <Link 
                    href={item.href} 
                    className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors inline-block"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Secure Commerce (3 Cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider font-display">
              Secure Commerce
            </h4>
            <div className="space-y-2.5 text-xs">
              {trustItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-800/40 shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-200 leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright */}
        <div className="pt-8 mt-10 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <p>© 2026 NEXORA. All rights reserved.</p>
        </div>
      </Container>
    </footer>
  );
}
