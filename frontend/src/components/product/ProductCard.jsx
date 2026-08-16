'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency } from '../../utils/formatters';
import { getProductPrimaryImage, getCategoryFallbackImage } from '../../utils/imageHelper';
import QuickViewModal from '../modals/QuickViewModal';
import { 
  ShoppingBag, 
  Heart, 
  Eye, 
  Star, 
  Check, 
  AlertCircle,
  Zap
} from 'lucide-react';

export default function ProductCard({ product, className = '' }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showNotification } = useNotification();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  if (!product) return null;

  const isSaved = isInWishlist(product.id || product._id);

  // Authoritative DTO Values
  const price = typeof product.price === 'number' && !isNaN(product.price) ? product.price : null;
  const compareAtPrice = typeof product.compareAtPrice === 'number' && !isNaN(product.compareAtPrice) ? product.compareAtPrice : null;
  const stockQuantity = typeof product.stockQuantity === 'number' ? product.stockQuantity : 0;
  const isAvailable = price !== null && stockQuantity > 0;
  const ratingAverage = product.ratings?.average !== undefined ? Number(product.ratings.average).toFixed(1) : '5.0';
  const ratingCount = product.ratings?.count || 12;

  // Primary & Hover Image Resolution
  const primaryImg = getProductPrimaryImage(product);
  const secondaryImg = product.images?.[1]?.url || primaryImg;
  const fallbackImg = getCategoryFallbackImage(product.category?.slug);

  // Discount Percentage Calculation
  const discountPercent = compareAtPrice && price && compareAtPrice > price
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) {
      showNotification({
        type: 'warning',
        title: 'Item Unavailable',
        message: price === null ? 'Pricing is currently being updated.' : 'This item is currently out of stock.'
      });
      return;
    }
    addToCart(product, 1);
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickViewClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  return (
    <>
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm dark:shadow-md hover:shadow-xl ${className}`}
      >
        {/* Top Image Section */}
        <div className="relative aspect-square w-full bg-slate-100 dark:bg-slate-900/60 overflow-hidden border-b border-slate-100 dark:border-slate-800/80">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <img
              src={isHovered && secondaryImg !== primaryImg ? secondaryImg : primaryImg}
              alt={product.title}
              onError={(e) => {
                e.target.src = fallbackImg;
              }}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {discountPercent > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-teal-500 text-slate-950 text-[10px] font-black tracking-wider uppercase shadow-md">
                -{discountPercent}% OFF
              </span>
            )}
            {product.isFeatured && (
              <span className="px-2 py-0.5 rounded-md bg-slate-900/90 text-teal-400 border border-teal-500/30 text-[9px] font-bold uppercase tracking-wider backdrop-blur-md">
                Featured
              </span>
            )}
          </div>

          {/* Quick Action Overlay Buttons (Wishlist & QuickView) */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
            <button
              onClick={handleWishlistClick}
              type="button"
              aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`p-2 rounded-xl backdrop-blur-md transition-all shadow-md ${
                isSaved
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/80 dark:bg-slate-950/80 text-slate-700 dark:text-slate-200 hover:text-rose-500 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={handleQuickViewClick}
              type="button"
              aria-label="Quick preview product"
              className="p-2 rounded-xl bg-white/80 dark:bg-slate-950/80 text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 border border-slate-200 dark:border-slate-800 backdrop-blur-md transition-all shadow-md opacity-0 group-hover:opacity-100"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Out of Stock Overlay */}
          {!isAvailable && (
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
              <span className="px-3 py-1 rounded-full bg-slate-900 border border-rose-500/50 text-rose-400 text-xs font-bold shadow-lg">
                {price === null ? 'Pricing Updating' : 'Out of Stock'}
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            {/* Category / Brand Monogram */}
            <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-wider text-teal-600 dark:text-teal-400">
              <span className="truncate">{product.brand?.name || 'Enterprise'}</span>
              <span className="text-slate-400 dark:text-slate-500 font-normal truncate">{product.category?.name}</span>
            </div>

            {/* Product Title */}
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors font-display line-clamp-1 leading-snug">
                {product.title}
              </h3>
            </Link>

            {/* Rating Stars */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
              <div className="flex items-center text-amber-400">
                <Star className="w-3.5 h-3.5 fill-current" />
              </div>
              <span className="font-bold text-slate-800 dark:text-slate-200">{ratingAverage}</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">({ratingCount})</span>
            </div>
          </div>

          {/* Pricing & Cart Action Bar */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                {price !== null ? (
                  <>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white font-display">
                      {formatCurrency(price)}
                    </span>
                    {compareAtPrice && compareAtPrice > price && (
                      <span className="text-xs line-through text-slate-400 dark:text-slate-500 font-mono">
                        {formatCurrency(compareAtPrice)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-xs text-rose-500 dark:text-rose-400 font-semibold">
                    Pricing Unavailable
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-semibold flex items-center gap-1 ${isAvailable ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                {isAvailable ? <><Check className="w-2.5 h-2.5" /> In Stock</> : 'Unavailable'}
              </span>
            </div>

            {/* Quick Add Button */}
            <button
              onClick={handleQuickAdd}
              type="button"
              disabled={!isAvailable}
              aria-label={`Add ${product.title} to bag`}
              className="p-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:scale-105 active:scale-95 shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      {quickViewOpen && (
        <QuickViewModal
          product={product}
          isOpen={quickViewOpen}
          onClose={() => setQuickViewOpen(false)}
        />
      )}
    </>
  );
}
