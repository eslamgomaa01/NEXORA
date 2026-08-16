'use client';

import React from 'react';
import Link from 'next/link';
import Container from '../../components/layout/Container';
import Breadcrumb from '../../components/navigation/Breadcrumb';
import Button from '../../components/buttons/Button';
import ProductCard from '../../components/product/ProductCard';
import EmptyState from '../../components/common/EmptyState';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useNotification } from '../../context/NotificationContext';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist, wishlistCount } = useWishlist();
  const { addToCart } = useCart();
  const { showNotification } = useNotification();

  const handleMoveAllToCart = () => {
    wishlistItems.forEach((product) => {
      addToCart(product, 1);
      removeFromWishlist(product.id || product._id);
    });
    showNotification({
      type: 'success',
      title: 'Items Moved to Cart',
      message: `All ${wishlistItems.length} wishlist items added to your shopping bag.`
    });
  };

  if (wishlistItems.length === 0) {
    return (
      <Container className="py-12 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
        <Breadcrumb items={[{ label: 'Saved Wishlist', href: '/wishlist' }]} />
        <div className="py-8">
          <EmptyState
            icon={Heart}
            title="Your Wishlist is Empty"
            description="Save items you love by tapping the heart icon on any product card."
            actionLabel="Discover Products"
            onAction={() => (window.location.href = '/products')}
          />
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 space-y-8 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      <Breadcrumb items={[{ label: 'Saved Wishlist', href: '/wishlist' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
            My Saved Wishlist ({wishlistCount})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Keep track of hardware items you want to purchase or monitor for promotional deals.
          </p>
        </div>

        <Button
          onClick={handleMoveAllToCart}
          size="sm"
          className="bg-teal-600 hover:bg-teal-500 text-white"
          icon={ShoppingBag}
        >
          Add All to Shopping Bag
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlistItems.map((product) => (
          <ProductCard key={product.id || product._id} product={product} />
        ))}
      </div>
    </Container>
  );
}
