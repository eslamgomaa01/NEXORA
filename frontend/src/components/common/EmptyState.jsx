import React from 'react';
import Link from 'next/link';
import Button from '../buttons/Button';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export default function EmptyState({
  icon: Icon = ShoppingBag,
  title = 'No items found',
  description = 'Try adjusting your search criteria or filters.',
  actionLabel = 'Explore Catalog',
  actionHref = '/products',
  onAction = null,
  className = ''
}) {
  return (
    <div className={`p-8 sm:p-12 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] text-center space-y-4 shadow-sm dark:shadow-md transition-colors ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto shadow-inner">
        <Icon className="w-7 h-7" />
      </div>

      <div className="space-y-1.5 max-w-sm mx-auto">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-serif">
          {title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {description}
        </p>
      </div>

      <div className="pt-2">
        {onAction ? (
          <Button
            onClick={onAction}
            size="md"
            className="bg-teal-600 hover:bg-teal-500 text-white"
            icon={ArrowRight}
          >
            {actionLabel}
          </Button>
        ) : (
          <Link href={actionHref}>
            <Button
              size="md"
              className="bg-teal-600 hover:bg-teal-500 text-white"
              icon={ArrowRight}
            >
              {actionLabel}
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
