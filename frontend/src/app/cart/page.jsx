'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Container from '../../components/layout/Container';
import Breadcrumb from '../../components/navigation/Breadcrumb';
import Button from '../../components/buttons/Button';
import EmptyState from '../../components/common/EmptyState';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency } from '../../utils/formatters';
import { getProductPrimaryImage, getCategoryFallbackImage } from '../../utils/imageHelper';
import { 
  ShoppingBag, 
  Trash2, 
  Heart, 
  Plus, 
  Minus, 
  ArrowRight, 
  Truck, 
  ShieldCheck, 
  Tag, 
  RotateCcw,
  Check
} from 'lucide-react';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    itemCount
  } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showNotification } = useNotification();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const freeShippingThreshold = 75;
  const isFreeShipping = subtotal >= freeShippingThreshold || appliedCoupon?.freeShipping;
  const shippingCost = isFreeShipping || subtotal === 0 ? 0 : 15.00;
  
  // Calculate discount
  const discountAmount = appliedCoupon?.discountPercent
    ? (subtotal * appliedCoupon.discountPercent) / 100
    : 0;

  const estimatedTax = subtotal > 0 ? (subtotal - discountAmount) * 0.08 : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCost + estimatedTax);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const cleanCode = couponInput.trim().toUpperCase();
    if (cleanCode === 'NEXORA10' || cleanCode === 'AURA10') {
      const coupon = { code: cleanCode, discountPercent: 10, description: '10% Launch Discount' };
      setAppliedCoupon(coupon);
      showNotification({
        type: 'success',
        title: 'Coupon Applied',
        message: `Applied ${coupon.code}: ${coupon.description}`
      });
    } else if (cleanCode === 'WELCOME20') {
      const coupon = { code: 'WELCOME20', discountPercent: 20, description: '20% Welcome Voucher' };
      setAppliedCoupon(coupon);
      showNotification({
        type: 'success',
        title: 'Coupon Applied',
        message: `Applied ${coupon.code}: ${coupon.description}`
      });
    } else {
      showNotification({
        type: 'error',
        title: 'Invalid Coupon Code',
        message: 'Try code: NEXORA10 or WELCOME20'
      });
    }
  };

  const handleMoveToWishlist = (item) => {
    if (!isInWishlist(item.product.id || item.product._id)) {
      toggleWishlist(item.product);
    }
    removeFromCart(item.id);
    showNotification({
      type: 'info',
      title: 'Moved to Wishlist',
      message: `${item.product.title} moved from cart to saved items.`
    });
  };

  if (items.length === 0) {
    return (
      <Container className="py-12 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
        <Breadcrumb items={[{ label: 'Shopping Cart', href: '/cart' }]} />
        <div className="py-8">
          <EmptyState
            icon={ShoppingBag}
            title="Your Shopping Cart is Empty"
            description="Explore our high-performance electronics, acoustics, and creator hardware."
            actionLabel="Start Shopping"
            onAction={() => (window.location.href = '/products')}
          />
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 space-y-8 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      <Breadcrumb items={[{ label: 'Shopping Cart', href: '/cart' }]} />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
            Shopping Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Authoritative pricing & inventory reserved upon checkout initiation.
          </p>
        </div>

        <button
          onClick={clearCart}
          type="button"
          className="text-xs text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 font-semibold transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items List (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const img = getProductPrimaryImage(item.product);
            const price = item.selectedVariant?.price !== undefined && item.selectedVariant?.price !== null
              ? item.selectedVariant.price
              : item.product.price;

            const isSaved = isInWishlist(item.product.id || item.product._id);

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm dark:shadow-md flex flex-col sm:flex-row gap-5 transition-colors"
              >
                {/* Thumbnail */}
                <div className="relative w-full sm:w-28 h-28 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0">
                  <img
                    src={img}
                    alt={item.product.title}
                    onError={(e) => {
                      e.target.src = getCategoryFallbackImage(item.product.category?.slug);
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                        {item.product.brand?.name} • {item.product.category?.name}
                      </span>
                      <Link href={`/products/${item.product.slug}`}>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-display line-clamp-1">
                          {item.product.title}
                        </h3>
                      </Link>
                      {item.selectedVariant && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Option: <span className="font-semibold text-slate-800 dark:text-slate-200">{item.selectedVariant.name}</span>
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white font-display">
                        {formatCurrency(price * item.quantity)}
                      </span>
                      {item.quantity > 1 && (
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          {formatCurrency(price)} each
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions & Quantity */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center gap-3">
                      {/* Quantity Selector */}
                      <div className="inline-flex items-center border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 p-0.5 text-xs">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          type="button"
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-mono font-bold text-slate-900 dark:text-white">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          type="button"
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleMoveToWishlist(item)}
                        type="button"
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-1 transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5" /> Save for later
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      type="button"
                      className="text-xs text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary Card (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] shadow-sm dark:shadow-xl space-y-5 transition-colors">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif pb-3 border-b border-slate-100 dark:border-slate-800">
              Order Summary
            </h3>

            {/* Price Calculations */}
            <div className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Cart Subtotal</span>
                <span className="font-semibold text-slate-900 dark:text-white font-display">{formatCurrency(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                  <span>Voucher Discount ({appliedCoupon.code})</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Standard Delivery</span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">FREE</span>
                  ) : (
                    formatCurrency(shippingCost)
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Estimated Sales Tax (8%)</span>
                <span className="text-slate-800 dark:text-white">{formatCurrency(estimatedTax)}</span>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900 dark:text-white">Estimated Total</span>
                <span className="text-2xl font-black text-teal-600 dark:text-teal-400 font-display">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>

            {/* Coupon Box */}
            <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code (e.g. NEXORA10)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <Button type="submit" size="sm" variant="outline" className="border-slate-300 dark:border-slate-700 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800">
                  Apply
                </Button>
              </div>
            </form>

            {/* Checkout Action */}
            <Link href="/checkout" className="block pt-2">
              <Button size="lg" className="w-full bg-teal-600 hover:bg-teal-500 text-white shadow-lg shadow-teal-600/20" icon={ArrowRight}>
                Proceed to Checkout
              </Button>
            </Link>

            <div className="pt-2 flex items-center justify-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>Real Stripe Checkout with HMAC-SHA256 Webhook</span>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
