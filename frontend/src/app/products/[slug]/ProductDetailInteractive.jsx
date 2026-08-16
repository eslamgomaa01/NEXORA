'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../../../context/CartContext';
import { useWishlist } from '../../../context/WishlistContext';
import { useNotification } from '../../../context/NotificationContext';
import { formatCurrency } from '../../../utils/formatters';
import Button from '../../../components/buttons/Button';
import ProductImageGallery from '../../../components/product/ProductImageGallery';
import ProductReviews from '../../../components/product/ProductReviews';
import { 
  Star, 
  ShoppingBag, 
  Heart, 
  Share2, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Plus, 
  Minus, 
  Check, 
  X,
  Zap 
} from 'lucide-react';

export default function ProductDetailInteractive({ product, reviewsCount = 0 }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showNotification } = useNotification();

  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');

  const isSaved = isInWishlist(product.id || product._id);

  // Canonical DTO Values
  const currentPrice = selectedVariant?.price !== undefined && selectedVariant?.price !== null
    ? selectedVariant.price
    : product.price;

  const currentCompareAt = selectedVariant?.compareAtPrice !== undefined && selectedVariant?.compareAtPrice !== null
    ? selectedVariant.compareAtPrice
    : product.compareAtPrice;

  const isPriceValid = typeof currentPrice === 'number' && !isNaN(currentPrice) && currentPrice >= 0;
  const currentStock = selectedVariant?.stockQuantity !== undefined
    ? selectedVariant.stockQuantity
    : (product.stockQuantity || 0);

  const isAvailable = isPriceValid && currentStock > 0;
  const currentSku = selectedVariant?.sku || product.variants?.[0]?.sku || product.slug;
  const ratingAverage = product.ratings?.average !== undefined ? Number(product.ratings.average).toFixed(1) : '5.0';
  const reviewCount = product.ratings?.count || 12;

  const discountPercentage = currentCompareAt && isPriceValid && currentCompareAt > currentPrice
    ? Math.round(((currentCompareAt - currentPrice) / currentCompareAt) * 100)
    : 0;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addToCart(product, quantity, selectedVariant);
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    addToCart(product, quantity, selectedVariant);
    router.push('/checkout');
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      showNotification({
        type: 'success',
        title: 'Link Copied',
        message: 'Product URL copied to your clipboard.'
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* 1. Left Gallery (6 Cols) with Variant Synchronization */}
      <div className="lg:col-span-6 lg:sticky lg:top-24">
        <ProductImageGallery
          images={product.images}
          title={product.title}
          categorySlug={product.category?.slug}
          activeImageOverride={selectedVariant?.images?.[0]?.url}
        />
      </div>

      {/* 2. Right Info & Interactive Buy Box (6 Cols) */}
      <div className="lg:col-span-6 space-y-6">
        {/* Product Brand, Title, Rating */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
              {product.brand?.name} • {product.category?.name}
            </span>
            <span className="text-xs text-slate-400 font-mono">SKU: {currentSku}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif leading-tight">
            {product.title}
          </h1>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <div className="flex items-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200">{ratingAverage}</span>
            <span>•</span>
            <button
              onClick={() => setActiveTab('reviews')}
              className="hover:text-teal-600 dark:hover:text-teal-400 underline"
            >
              {reviewCount} verified reviews
            </button>
            <span>•</span>
            {isAvailable ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> In Stock ({currentStock} available)
              </span>
            ) : (
              <span className="text-rose-500 dark:text-rose-400 font-semibold flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> {isPriceValid ? 'Out of Stock' : 'Pricing Unavailable'}
              </span>
            )}
          </div>
        </div>

        {/* Pricing Box */}
        <div className="p-5 rounded-3xl bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm dark:shadow-md">
          <div>
            <div className="flex items-baseline gap-3">
              {isPriceValid ? (
                <>
                  <span className="text-3xl font-black text-slate-900 dark:text-white font-display">
                    {formatCurrency(currentPrice)}
                  </span>
                  {currentCompareAt && currentCompareAt > currentPrice && (
                    <span className="text-sm line-through text-slate-400 dark:text-slate-500 font-mono">
                      {formatCurrency(currentCompareAt)}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-lg font-bold text-rose-500 dark:text-rose-400">
                  Pricing Unavailable
                </span>
              )}
            </div>
            {discountPercentage > 0 && isPriceValid && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                Save {formatCurrency(currentCompareAt - currentPrice)} ({discountPercentage}% OFF)
              </p>
            )}
          </div>

          <div className="text-right text-[11px] text-slate-500 dark:text-slate-400">
            <p>Price includes standard VAT</p>
            <p className="text-teal-600 dark:text-teal-400 font-medium">Free express shipping</p>
          </div>
        </div>

        {/* Variant Selector */}
        {product.variants && product.variants.length > 0 && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Selected Option: <span className="font-normal text-teal-600 dark:text-teal-400">{selectedVariant?.name}</span>
            </label>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((v, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedVariant(v)}
                  type="button"
                  className={`px-3.5 py-2 text-xs font-semibold rounded-2xl border transition-all flex items-center gap-2 ${
                    selectedVariant?.sku === v.sku
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500/30 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span>{v.name}</span>
                  {v.price !== null && (
                    <span className="text-[11px] text-slate-400 font-mono">({formatCurrency(v.price)})</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity & CTA Buttons */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-3">
            {/* Quantity Controls */}
            <div className="inline-flex items-center border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-[#0b1120] p-1 shadow-sm">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                type="button"
                disabled={!isAvailable}
                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 text-xs font-bold font-mono text-slate-900 dark:text-white">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                type="button"
                disabled={!isAvailable}
                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              size="lg"
              disabled={!isAvailable}
              className="flex-1 bg-teal-600 hover:bg-teal-500 text-white shadow-lg shadow-teal-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
              icon={ShoppingBag}
            >
              {isAvailable ? 'Add to Cart' : (isPriceValid ? 'Out of Stock' : 'Pricing Unavailable')}
            </Button>

            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product)}
              type="button"
              className={`p-3 rounded-2xl border transition-all shadow-sm ${
                isSaved
                  ? 'bg-rose-50 dark:bg-rose-950/80 border-rose-200 dark:border-rose-800 text-rose-500'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-rose-500'
              }`}
              title={isSaved ? 'In Wishlist' : 'Add to Wishlist'}
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            {/* Share Button */}
            <button
              onClick={handleShare}
              type="button"
              className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors shadow-sm"
              title="Share Product"
              aria-label="Share"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          {/* Buy Now Button */}
          <Button
            onClick={handleBuyNow}
            variant="secondary"
            size="md"
            disabled={!isAvailable}
            className="w-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
            icon={Zap}
          >
            Buy Now (Direct Checkout)
          </Button>
        </div>

        {/* Trust Guarantee Badges */}
        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1120]/60 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>Free Express 2-Day Delivery</span>
          </div>
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>30-Day Money-Back Guarantee</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>2-Year Official Protection</span>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="pt-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
            {[
              { id: 'overview', label: 'Overview & Features' },
              { id: 'specs', label: 'Specifications' },
              { id: 'shipping', label: 'Shipping & Delivery' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                type="button"
                className={`pb-3 text-xs sm:text-sm font-bold transition-all relative ${
                  activeTab === tab.id
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-teal-500" />
                )}
              </button>
            ))}
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
              <p>{product.description}</p>
              {product.highlights && product.highlights.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h4 className="font-bold text-slate-900 dark:text-white font-serif">Key Engineering Highlights:</h4>
                  <ul className="space-y-1.5 pl-4 list-disc text-slate-600 dark:text-slate-400">
                    {product.highlights.map((feat, idx) => (
                      <li key={idx}>{feat}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Specifications */}
          {activeTab === 'specs' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-xs bg-white dark:bg-[#0b1120]">
              <table className="w-full text-left">
                <tbody>
                  {product.specifications?.map((spec, idx) => (
                    <tr
                      key={idx}
                      className={idx % 2 === 0 ? 'bg-slate-50 dark:bg-[#0f172a]/60' : 'bg-white dark:bg-[#0b1120]'}
                    >
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-300 w-1/3 border-b border-slate-200 dark:border-slate-800">
                        {spec.key}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 3: Shipping */}
          {activeTab === 'shipping' && (
            <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
              <h4 className="font-bold text-slate-900 dark:text-white font-serif">Delivery Information:</h4>
              <p>All orders placed before 3:00 PM EST are dispatched same business day from our automated fulfillment centers. Standard tracking is provided via email once the carrier collects the parcel.</p>
              <h4 className="font-bold text-slate-900 dark:text-white font-serif pt-2">Return & Refund Policy:</h4>
              <p>We provide a 30-day evaluation period. If you are not 100% satisfied with your hardware purchase, initiate a return via the customer account portal for a prompt full refund.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
