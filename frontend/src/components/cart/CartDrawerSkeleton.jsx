import React from 'react';
import { Skeleton } from '../loaders/Spinner';

export default function CartDrawerSkeleton() {
  return (
    <div className="p-4 space-y-4">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <Skeleton className="w-16 h-16 rounded-lg shrink-0" variant="rectangular" />
          <div className="flex-1 space-y-2">
            <Skeleton className="w-3/4 h-4" />
            <Skeleton className="w-1/3 h-3" />
            <Skeleton className="w-1/4 h-4" />
          </div>
        </div>
      ))}
    </div>
  );
}
