'use client';

import React, { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { Mail, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { showNotification } = useNotification();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showNotification({
        type: 'warning',
        title: 'Valid Email Required',
        message: 'Please provide a valid email address to subscribe.'
      });
      return;
    }

    setIsSubscribed(true);
    showNotification({
      type: 'success',
      title: 'Subscribed to NEXORA Insider',
      message: 'You have been registered for hardware announcements and private vouchers.'
    });
  };

  return (
    <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] p-8 sm:p-12 shadow-xl transition-colors">
      {/* Background Subtle Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 via-transparent to-teal-500/5 pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/40">
          <Sparkles className="w-3 h-3" /> NEXORA Insider Newsletter
        </div>

        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
          Stay Ahead of Next-Gen Technology
        </h3>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Subscribe to receive exclusive hardware release announcements, direct architectural insights, and early-access promotion codes.
        </p>

        {isSubscribed ? (
          <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/60 flex items-center justify-center gap-2 text-teal-800 dark:text-teal-300 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Thank you for subscribing to NEXORA Insider.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2">
            <div className="relative flex-1">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex.morgan@example.com"
                required
                className="w-full pl-10 pr-4 py-3 text-xs rounded-2xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-inner"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all shadow-md hover:scale-105 active:scale-95"
            >
              <span>Subscribe</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          We respect your privacy. Unsubscribe at any time with a single click.
        </p>
      </div>
    </div>
  );
}
