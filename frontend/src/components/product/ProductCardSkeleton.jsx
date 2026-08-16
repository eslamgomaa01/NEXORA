import React from 'react';
import { Skeleton } from '../loaders/Spinner';

export default function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
      {/* Product Image Skeleton */}
      <Skeleton className="w-full h-48 rounded-lg" variant="rectangular" />
      {/* Category Pill */}
      <Skeleton className="w-20 h-4 rounded-full" />
      {/* Title */}
      <Skeleton className="w-3/4 h-5" />
      <Skeleton className="w-1/2 h-4" />
      {/* Price & Action */}
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="w-16 h-6" />
        <Skeleton className="w-24 h-8 rounded-lg" variant="rectangular" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}
