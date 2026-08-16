'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';

export default function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="relative bg-slate-100 dark:bg-[#070b14] text-slate-700 dark:text-slate-300 text-xs py-2 px-4 border-b border-slate-200 dark:border-slate-800/80 transition-colors z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left Spacer for balance */}
        <div className="hidden sm:block w-6" />

        {/* Center Announcement */}
        <div className="flex-1 flex items-center justify-center text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-medium text-[11px] sm:text-xs group"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
            <span className="truncate">Free standard shipping on orders over $75 across all categories</span>
            <ArrowRight className="w-3 h-3 text-teal-600 dark:text-teal-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </Link>
        </div>

        {/* Right Dismiss Button */}
        <button
          onClick={() => setIsVisible(false)}
          type="button"
          aria-label="Dismiss announcement"
          className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5 rounded transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
