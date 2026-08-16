'use client';

import React from 'react';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from './ProductCardSkeleton';
import EmptyState from '../common/EmptyState';
import { PackageOpen } from 'lucide-react';

export default function ProductGrid({
  products = [],
  isLoading = false,
  loading = false,
  viewMode = 'grid',
  columns = '4', // '3' | '4' | '5'
  emptyTitle = 'No products found',
  emptyDescription = 'Try adjusting your search query or filter criteria.',
  onResetFilters,
  className = ''
}) {
  const isGridLoading = Boolean(isLoading || loading);

  if (isGridLoading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (!products || products.length === 0) {
    return (
      <EmptyState
        icon={PackageOpen}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onResetFilters ? 'Clear All Filters' : 'Explore Catalog'}
        onAction={onResetFilters || (() => (window.location.href = '/products'))}
      />
    );
  }

  if (viewMode === 'list') {
    return (
      <div className={`space-y-4 ${className}`}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} viewMode="list" />
        ))}
      </div>
    );
  }

  const colClasses = {
    '3': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    '4': 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    '5': 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
  };

  return (
    <div className={`grid gap-4 sm:gap-6 ${colClasses[columns] || colClasses['4']} ${className}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} viewMode="grid" />
      ))}
    </div>
  );
}
