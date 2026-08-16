'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';
import { getProductPrimaryImage, getCategoryFallbackImage } from '../../utils/imageHelper';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  Truck, 
  ShieldCheck 
} from 'lucide-react';

export default function CartDrawer() {
  const {
    items,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeFromCart,
    subtotal,
    itemCount
  } = useCart();

  const freeShippingThreshold = 75;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isCartDrawerOpen) {
        closeCartDrawer();
      }
    };
    if (isCartDrawerOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartDrawerOpen, closeCartDrawer]);

  if (!isCartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={closeCartDrawer}
        className="absolute inset-0 bg-slate-950/60 dark:bg-[#070b14]/80 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#0b1120] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col text-slate-800 dark:text-slate-100">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white font-serif">
                Shopping Cart ({itemCount})
              </h2>
            </div>
            <button
              onClick={closeCartDrawer}
              type="button"
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Meter */}
          <div className="px-5 py-3 bg-slate-50 dark:bg-[#070b14] border-b border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between mb-1.5 text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <Truck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                {amountToFreeShipping === 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    You unlocked Free Express Shipping!
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-teal-600 dark:text-teal-400">{formatCurrency(amountToFreeShipping)}</strong> more for Free Shipping
                  </span>
                )}
              </span>
              <span className="font-semibold text-teal-600 dark:text-teal-400">{Math.round(progressPercent)}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-teal-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-slate-100 dark:divide-slate-800/80">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">Your Cart is Empty</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                    Discover studio audio, creator laptops, and smart wearables.
                  </p>
                </div>
                <Link
                  href="/products"
                  onClick={closeCartDrawer}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white transition-all shadow-md"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const img = getProductPrimaryImage(item.product);
                const price = item.selectedVariant?.price !== undefined && item.selectedVariant?.price !== null
                  ? item.selectedVariant.price
                  : item.product.price;

                return (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    {/* Thumbnail */}
                    <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0">
                      <img
                        src={img}
                        alt={item.product.title}
                        onError={(e) => {
                          e.target.src = getCategoryFallbackImage(item.product.category?.slug);
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Info & Controls */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.product.slug}`}
                            onClick={closeCartDrawer}
                            className="text-xs font-bold text-slate-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-400 transition-colors line-clamp-1 font-display"
                          >
                            {item.product.title}
                          </Link>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            type="button"
                            className="text-slate-400 hover:text-rose-500 p-0.5 transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.selectedVariant && (
                          <p className="text-[11px] text-teal-600 dark:text-teal-400/80 truncate">
                            Option: {item.selectedVariant.name}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {/* Quantity Counter */}
                        <div className="inline-flex items-center border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 p-0.5 text-xs">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            type="button"
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 font-mono font-bold text-slate-900 dark:text-white text-xs">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            type="button"
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Price Subtotal */}
                        <span className="font-extrabold text-slate-900 dark:text-white text-xs font-display">
                          {formatCurrency(price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Footer */}
          {items.length > 0 && (
            <div className="p-5 bg-slate-50 dark:bg-[#070b14] border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Subtotal</span>
                <span className="font-black text-lg text-slate-900 dark:text-white font-display">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <div className="space-y-2">
                <Link
                  href="/checkout"
                  onClick={closeCartDrawer}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-lg shadow-teal-600/20 transition-all"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/cart"
                  onClick={closeCartDrawer}
                  className="w-full flex items-center justify-center py-2.5 rounded-2xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all"
                >
                  View Full Cart
                </Link>
              </div>

              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Encrypted 256-Bit SSL Checkout Powered by Stripe</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
