'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';
import Container from './Container';
import ThemeToggle from './ThemeToggle';
import AnnouncementBar from './AnnouncementBar';
import MegaMenu from '../navigation/MegaMenu';
import { 
  ShoppingBag, 
  Heart, 
  User, 
  Menu, 
  X, 
  Search, 
  ChevronDown, 
  LayoutDashboard,
  Flame,
  Sparkles,
  ArrowRight,
  Grid
} from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const searchRef = useRef(null);
  const megaMenuTimeoutRef = useRef(null);

  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCartDrawer } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isAuthenticated, logout } = useAuth();

  // Load categories on mount
  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const res = await ApiService.categories.list();
        if (isMounted && res.success && res.data?.categories) {
          setCategories(res.data.categories);
        }
      } catch (e) {
        console.error('[Navbar] Failed to fetch categories:', e);
      }
    }
    loadCategories();
    return () => { isMounted = false; };
  }, []);

  // Fetch search suggestions as user types
  useEffect(() => {
    let isMounted = true;
    if (searchQuery.trim().length < 2) {
      setSearchSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await ApiService.products.list({ search: searchQuery.trim(), limit: 5 });
        if (isMounted && res.success && res.data?.products) {
          setSearchSuggestions(res.data.products);
        }
      } catch (e) {}
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchFocused(false);
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Close search suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route navigation
  useEffect(() => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Robust MegaMenu Hover Handlers with Intentional Bridge Timeout
  const handleMegaMenuEnter = () => {
    if (megaMenuTimeoutRef.current) {
      clearTimeout(megaMenuTimeoutRef.current);
      megaMenuTimeoutRef.current = null;
    }
    setMegaMenuOpen(true);
  };

  const handleMegaMenuLeave = () => {
    if (megaMenuTimeoutRef.current) {
      clearTimeout(megaMenuTimeoutRef.current);
    }
    megaMenuTimeoutRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 250);
  };

  // Role-Aware Navigation Links: Admin visible strictly to ADMIN / MANAGER
  const isAdminOrManager = isAuthenticated && user && (user.role === 'ADMIN' || user.role === 'MANAGER');

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Catalog' },
    { href: '/products?sort=newest', label: 'New Arrivals', icon: Sparkles },
    { href: '/products?sort=biggest_discount', label: 'Flash Deals', icon: Flame },
    { href: '/orders', label: 'Orders' },
    ...(isAdminOrManager ? [{ href: '/admin', label: 'Admin', icon: LayoutDashboard }] : [])
  ];

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname === href || (href !== '/' && pathname.startsWith(href));
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-md transition-colors">
      {/* 1. Top Announcement Bar */}
      <AnnouncementBar />

      <Container>
        {/* Row 1: Logo | Search | Actions */}
        <div className="flex items-center justify-between h-20 gap-6">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 rounded-xl bg-teal-500 flex items-center justify-center text-slate-950 shadow-md font-black text-sm font-display group-hover:scale-105 transition-transform">
              N
            </span>
            <span className="font-serif text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              NEX<span className="text-teal-600 dark:text-teal-400">ORA</span>
            </span>
          </Link>

          {/* Center Search Bar */}
          <div ref={searchRef} className="hidden md:block flex-1 max-w-xl relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search products, brands, or categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                className="w-full pl-10 pr-9 py-2.5 text-xs rounded-full border border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-[#0f172a]/70 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/60 focus:bg-white dark:focus:bg-[#0f172a] transition-all shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  type="button"
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Real-time Search Suggestions Dropdown */}
            {searchFocused && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-100 dark:divide-slate-800/80">
                <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Suggested Hardware</span>
                  <span>{searchSuggestions.length} Results</span>
                </div>
                {searchSuggestions.map((prod) => (
                  <Link
                    key={prod.id || prod._id}
                    href={`/products/${prod.slug}`}
                    onClick={() => setSearchFocused(false)}
                    className="p-3 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0">
                      <img
                        src={prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=100&q=80'}
                        alt={prod.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 truncate">
                        {prod.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {prod.category?.name} • <span className="font-semibold text-teal-600 dark:text-teal-400">${prod.price?.toFixed(2)}</span>
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-teal-600 dark:group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Icons & Auth */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0f172a]/70 hover:border-teal-500 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-teal-500 text-slate-950 text-[10px] font-black flex items-center justify-center shadow-md">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Drawer Trigger */}
            <button
              onClick={openCartDrawer}
              type="button"
              aria-label={`Open shopping cart with ${itemCount} items`}
              className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0f172a]/70 hover:border-teal-500 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-teal-500 text-slate-950 text-[10px] font-black flex items-center justify-center shadow-md">
                  {itemCount}
                </span>
              )}
            </button>

            {/* User Account / Auth */}
            {isAuthenticated && user ? (
              <div className="relative group">
                <Link
                  href="/account"
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email || 'user'}`}
                    alt={user.firstName || 'User'}
                    className="w-7 h-7 rounded-lg object-cover border border-slate-300 dark:border-slate-700"
                  />
                  <span className="hidden lg:block text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[100px] truncate">
                    {user.firstName || 'Account'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                </Link>

                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full mt-1 w-48 rounded-2xl bg-white dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 shadow-2xl py-2 text-xs invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all z-50 ring-1 ring-black/5 dark:ring-white/10">
                  <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white truncate">{user.firstName} {user.lastName}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 text-[10px] font-bold uppercase tracking-wider border border-teal-200 dark:border-teal-800/40">
                      {user.role}
                    </span>
                  </div>

                  <Link href="/account" className="block px-3.5 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white">
                    Profile & Addresses
                  </Link>
                  <Link href="/orders" className="block px-3.5 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white">
                    Orders & Invoices
                  </Link>

                  {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                    <Link href="/admin" className="block px-3.5 py-2 text-teal-600 dark:text-teal-400 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/80">
                      Admin Console
                    </Link>
                  )}

                  <div className="pt-1 mt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={logout}
                      type="button"
                      className="w-full text-left px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white shadow-sm transition-all"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Row 2: Categories Dropdown Trigger | Nav Links | Micro Assurance */}
        <div className="hidden lg:flex items-center justify-between py-3 border-t border-slate-200/80 dark:border-slate-800/80 text-xs">
          <div className="flex items-center gap-7">
            {/* Categories MegaMenu Trigger with Hover Bridge */}
            <div
              className="relative"
              onMouseEnter={handleMegaMenuEnter}
              onMouseLeave={handleMegaMenuLeave}
            >
              <button
                onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setMegaMenuOpen(!megaMenuOpen);
                  } else if (e.key === 'Escape') {
                    setMegaMenuOpen(false);
                  }
                }}
                type="button"
                aria-expanded={megaMenuOpen}
                aria-haspopup="true"
                className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-slate-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-400 transition-colors group"
              >
                <Grid className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 group-hover:scale-110 transition-transform" />
                <span>Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${megaMenuOpen ? 'rotate-180 text-teal-600 dark:text-teal-400' : ''}`} />
              </button>

              {/* Mega Menu Component */}
              <MegaMenu
                isOpen={megaMenuOpen}
                onClose={() => setMegaMenuOpen(false)}
                onMouseEnter={handleMegaMenuEnter}
                onMouseLeave={handleMegaMenuLeave}
              />
            </div>

            {/* Main Navigation Links */}
            <nav className="flex items-center gap-4 font-medium text-slate-700 dark:text-slate-300">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
                      active
                        ? 'bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-400 font-bold border border-teal-200 dark:border-teal-800/40 shadow-sm'
                        : 'hover:text-teal-600 dark:hover:text-teal-400 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Quick Right Assurance Badge */}
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-[11px] font-medium">
            <span className="w-2 h-2 rounded-full bg-teal-500" />
            <span>Next-Gen Technology</span>
          </div>
        </div>
      </Container>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b14] p-4 space-y-4 animate-in slide-in-from-top-2">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </form>

          {/* Mobile Nav Links */}
          <div className="space-y-1 text-xs font-semibold">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-xl ${
                  isActive(link.href)
                    ? 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile Categories List */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Categories</p>
            {categories.map((c) => (
              <Link
                key={c.id || c._id}
                href={`/categories/${c.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
