import React from 'react';
import { 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  CreditCard, 
  Lock, 
  Headphones 
} from 'lucide-react';

export default function TrustBanner() {
  const features = [
    {
      icon: Truck,
      title: 'Free Worldwide Express',
      description: 'On orders over $75 across all categories'
    },
    {
      icon: ShieldCheck,
      title: '2-Year Official Protection',
      description: 'Comprehensive hardware replacement guarantee'
    },
    {
      icon: RotateCcw,
      title: '30-Day Evaluation Period',
      description: 'Hassle-free returns with zero restocking fees'
    },
    {
      icon: Lock,
      title: 'Stripe Encrypted Checkout',
      description: 'PCI-DSS Level 1 tokenized payment ledger'
    }
  ];

  return (
    <div className="py-12 border-y border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#070b14]/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="flex items-start gap-4 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm dark:shadow-md transition-colors"
              >
                <div className="p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-800/40 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white font-display">
                    {feat.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
