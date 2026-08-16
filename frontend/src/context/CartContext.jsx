'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useNotification } from './NotificationContext';

const CartContext = createContext({
  items: [],
  addToCart: () => {},
  updateQuantity: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  isCartDrawerOpen: false,
  openCartDrawer: () => {},
  closeCartDrawer: () => {},
  itemCount: 0,
  subtotal: 0
});

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const { showNotification } = useNotification();

  // Load cart from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('auracommerce_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          // Filter out any corrupted items missing valid unitPrice
          const validItems = parsed.filter(
            (item) => typeof item.unitPrice === 'number' && !isNaN(item.unitPrice) && item.unitPrice >= 0
          );
          setItems(validItems);
        }
      }
    } catch (e) {
      console.warn('[AuraCommerce Cart]: Failed to parse stored cart state');
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('auracommerce_cart', JSON.stringify(items));
      } catch (e) {
        console.warn('[AuraCommerce Cart]: Failed to persist cart state');
      }
    }
  }, [items, isLoaded]);

  /**
   * Add item to cart with strict canonical price validation
   */
  const addToCart = (product, quantity = 1, variant = null) => {
    // 1. Resolve unit price from Canonical Product DTO
    const unitPrice = variant?.price !== undefined && variant?.price !== null
      ? variant.price
      : product.price;

    // 2. Strict Price Integrity Gate
    if (typeof unitPrice !== 'number' || isNaN(unitPrice) || unitPrice < 0) {
      showNotification({
        type: 'error',
        title: 'Cannot Add to Cart',
        message: 'This product or variant does not have valid pricing.'
      });
      return false;
    }

    const variantId = variant?.sku || 'default';
    const itemId = `${product.id}-${variantId}`;

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.id === itemId);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity
        };
        return updated;
      } else {
        return [
          ...prevItems,
          {
            id: itemId,
            product,
            quantity,
            variant,
            unitPrice,
            addedAt: new Date().toISOString()
          }
        ];
      }
    });

    const displayName = variant ? `${product.title} (${variant.name})` : product.title;
    showNotification({
      type: 'success',
      title: 'Added to Cart',
      message: `${displayName} (${quantity}) added to your shopping bag.`
    });

    setIsCartDrawerOpen(true);
    return true;
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item))
    );
  };

  const removeFromCart = (itemId) => {
    setItems((prev) => {
      const itemToRemove = prev.find((i) => i.id === itemId);
      if (itemToRemove) {
        showNotification({
          type: 'info',
          title: 'Item Removed',
          message: `${itemToRemove.product.title} was removed from your cart.`
        });
      }
      return prev.filter((item) => item.id !== itemId);
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);

  const itemCount = useMemo(() => {
    return items.reduce((total, item) => total + (item.quantity || 0), 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const price = typeof item.unitPrice === 'number' && !isNaN(item.unitPrice) ? item.unitPrice : 0;
      const qty = typeof item.quantity === 'number' && !isNaN(item.quantity) ? item.quantity : 1;
      return sum + (price * qty);
    }, 0);
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        itemCount,
        subtotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
