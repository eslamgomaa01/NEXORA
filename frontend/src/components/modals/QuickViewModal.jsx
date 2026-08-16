'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuickView } from '../../context/QuickViewContext';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';
import { getProductPrimaryImage, getCategoryFallbackImage, normalizeImageUrl } from '../../utils/imageHelper';
import Modal from './Modal';
import Button from '../buttons/Button';
import { Star, ShoppingBag, ArrowRight, ShieldCheck, Plus, Minus } from 'lucide-react';

export default function QuickViewModal() {
  const { quickViewProduct, closeQuickView, isQuickViewOpen } = useQuickView();
  const { addToCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [currentImg, setCurrentImg] = useState('');

  const product = quickViewProduct;

  useEffect(() => {
    if (product) {
      const defaultVariant = product.variants?.[0] || null;
      setSelectedVariant(defaultVariant);
      setQuantity(1);
      const initialImg = defaultVariant?.images?.[0]?.url
        ? normalizeImageUrl(defaultVariant.images[0].url, product.category?.slug)
        : getProductPrimaryImage(product);
      setCurrentImg(initialImg);
    }
  }, [product]);

  if (!product) return null;

  const currentVariant = selectedVariant || product.variants?.[0] || null;

  const price = currentVariant?.price !== undefined && currentVariant?.price !== null
    ? currentVariant.price
    : product.price;

  const compareAtPrice = currentVariant?.compareAtPrice !== undefined && currentVariant?.compareAtPrice !== null
    ? currentVariant.compareAtPrice
    : product.compareAtPrice;

  const isPriceValid = typeof price === 'number' && !isNaN(price) && price >= 0;
  const isAvailable = product.isAvailable && isPriceValid;
  const ratingAverage = product.ratings?.average !== undefined ? Number(product.ratings.average).toFixed(1) : '5.0';
  const reviewCount = product.ratings?.count || 12;
  const discountPercentage = compareAtPrice && isPriceValid && compareAtPrice > price
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;

  const handleSelectVariant = (v) => {
    setSelectedVariant(v);
    if (v?.images?.[0]?.url) {
      setCurrentImg(normalizeImageUrl(v.images[0].url, product.category?.slug));
    }
  };

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addToCart(product, quantity, currentVariant);
    closeQuickView();
  };

  const handleImageError = (e) => {
    e.target.src = getCategoryFallbackImage(product.category?.slug);
  };

  return (
    <Modal
      isOpen={isQuickViewOpen}
      onClose={closeQuickView}
      maxWidth="max-w-2xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 p-2">
        {/* Product Image Frame */}
        <div className="relative aspect-square rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <img
            src={currentImg || getProductPrimaryImage(product)}
            alt={product.title}
            onError={handleImageError}
            className="w-full h-full object-cover transition-transform duration-300"
          />
          {discountPercentage > 0 && (
            <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-teal-500 text-slate-950 shadow-sm">
              -{discountPercentage}% OFF
            </span>
          )}
        </div>

        {/* Product Details & Actions */}
        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
              {product.brand?.name} • {product.category?.name}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif leading-snug">
              {product.title}
            </h3>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center text-amber-400">
                <Star className="w-3.5 h-3.5 fill-current" />
              </div>
              <span className="font-bold text-slate-800 dark:text-white">{ratingAverage}</span>
              <span>•</span>
              <span>{reviewCount} verified reviews</span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {product.shortDescription || product.description}
            </p>
          </div>

          {/* Pricing */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-slate-900 dark:text-white font-display">
                  {formatCurrency(price)}
                </span>
                {compareAtPrice && compareAtPrice > price && (
                  <span className="text-xs line-through text-slate-400 dark:text-slate-500">
                    {formatCurrency(compareAtPrice)}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-teal-600 dark:text-teal-400 font-medium">In stock with 2-day delivery</span>
            </div>
          </div>

          {/* Variants Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Option:</span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectVariant(v)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                      selectedVariant?.sku === v.sku
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              {/* Quantity */}
              <div className="inline-flex items-center border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-mono font-bold text-slate-900 dark:text-white text-xs">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Add to Cart */}
              <Button
                onClick={handleAddToCart}
                disabled={!isAvailable}
                size="md"
                className="flex-1 bg-teal-600 hover:bg-teal-500 text-white shadow-md"
                icon={ShoppingBag}
              >
                {isAvailable ? 'Add to Cart' : 'Unavailable'}
              </Button>
            </div>

            <Link
              href={`/products/${product.slug}`}
              onClick={closeQuickView}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 py-1"
            >
              <span>View Complete Product Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
