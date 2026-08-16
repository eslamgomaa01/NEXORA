'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNotification } from './NotificationContext';

const WishlistContext = createContext({
  wishlistItems: [],
  toggleWishlist: () => {},
  isInWishlist: () => false,
  removeFromWishlist: () => {},
  wishlistCount: 0
});

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { showNotification } = useNotification();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('auracommerce_wishlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setWishlistItems(parsed);
        }
      }
    } catch (e) {
      console.warn('[AuraCommerce Wishlist]: Failed to parse wishlist');
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('auracommerce_wishlist', JSON.stringify(wishlistItems));
      } catch (e) {
        console.warn('[AuraCommerce Wishlist]: Failed to save wishlist');
      }
    }
  }, [wishlistItems, isLoaded]);

  const isInWishlist = (productId) => {
    return wishlistItems.some((item) => item.id === productId);
  };

  const toggleWishlist = (product) => {
    if (isInWishlist(product.id)) {
      setWishlistItems((prev) => prev.filter((item) => item.id !== product.id));
      showNotification({
        type: 'info',
        title: 'Removed from Wishlist',
        message: `${product.title} removed from your saved items.`
      });
    } else {
      setWishlistItems((prev) => [...prev, product]);
      showNotification({
        type: 'success',
        title: 'Saved to Wishlist',
        message: `${product.title} saved to your wishlist.`
      });
    }
  };

  const removeFromWishlist = (productId) => {
    setWishlistItems((prev) => prev.filter((item) => item.id !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        wishlistCount: wishlistItems.length
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
