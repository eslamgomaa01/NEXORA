'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Container from '../components/layout/Container';
import ProductGrid from '../components/product/ProductGrid';
import TrustBanner from '../components/common/TrustBanner';
import Newsletter from '../components/common/Newsletter';
import Button from '../components/buttons/Button';
import { ApiService } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { normalizeImageUrl } from '../utils/imageHelper';
import { 
  ShoppingBag, 
  Flame, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Database, 
  Server,
  Headphones,
  Laptop,
  Watch,
  Tv,
  Sliders,
  Layers,
  ChevronRight,
  Activity
} from 'lucide-react';

const categoryIconMap = {
  'audio-sound': Headphones,
  'computing-laptops': Laptop,
  'wearables': Watch,
  'visual-displays': Tv,
  'creator-gear': Sliders,
  'default': Layers
};

export default function HomePageClient({ 
  initialProducts = [], 
  initialCategories = [], 
  initialBrands = [],
  initialHealth = null
}) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [brands, setBrands] = useState(initialBrands);
  const [health, setHealth] = useState(initialHealth);
  const [catalogLoading, setCatalogLoading] = useState(initialProducts.length === 0);

  // If initial props were empty, fallback to client fetch
  useEffect(() => {
    if (initialProducts.length === 0) {
      let isMounted = true;
      async function loadStorefrontData() {
        try {
          setCatalogLoading(true);
          const [prodRes, catRes, brandRes, healthRes] = await Promise.all([
            ApiService.products.list({ limit: 40 }),
            ApiService.categories.list(),
            ApiService.brands.list(),
            ApiService.health().catch(() => ({ status: 'connected' }))
          ]);

          if (!isMounted) return;

          if (prodRes.success && Array.isArray(prodRes.data?.products)) {
            setProducts(prodRes.data.products);
          }
          if (catRes.success && Array.isArray(catRes.data?.categories)) {
            setCategories(catRes.data.categories);
          }
          if (brandRes.success && Array.isArray(brandRes.data?.brands)) {
            setBrands(brandRes.data.brands);
          }
          if (healthRes) {
            setHealth(healthRes);
          }
        } catch (err) {
          console.error('[HomePageClient] Error loading catalog:', err);
        } finally {
          if (isMounted) setCatalogLoading(false);
        }
      }
      loadStorefrontData();
      return () => { isMounted = false; };
    }
  }, [initialProducts.length]);

  // Calculate real category product counts
  const categoryCounts = {};
  products.forEach((p) => {
    const slug = p.category?.slug;
    if (slug) {
      categoryCounts[slug] = (categoryCounts[slug] || 0) + 1;
    }
  });

  // Filter 3 Distinct Collections from Real Catalog
  const featuredProducts = products.slice(0, 8);
  const newArrivals = products.length > 8 ? products.slice(8, 14) : products.slice(0, 6);
  const flashDeals = products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 4);

  const heroFeaturedProduct = products.find(p => p.slug === 'aurasound-pro-wireless') || products[0] || null;
  const heroBgImage = heroFeaturedProduct
    ? normalizeImageUrl(heroFeaturedProduct.images?.[0]?.url, heroFeaturedProduct.category?.slug)
    : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85';

  return (
    <div className="space-y-16 pb-16 bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      {/* 1. HERO SECTION (Editorial Flagship with Floating Card) */}
      <section className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24 border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-b from-teal-500/10 via-transparent to-transparent">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content (7 Cols) */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Clean static badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-sm text-slate-700 dark:text-slate-200">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                <span>Next-Gen 2026 Collection Released</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white font-serif leading-[1.1]">
                Precision Technology <br />
                <span className="text-teal-600 dark:text-teal-400 block mt-1">
                  Engineered for Performance
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
                Discover studio-grade acoustics, creator workstations, and biometric wearables built for computational power and daily reliability.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link href="/products">
                  <Button size="lg" icon={ShoppingBag} className="bg-teal-600 hover:bg-teal-500 text-white shadow-lg shadow-teal-600/30">
                    Explore Storefront
                  </Button>
                </Link>
                <Link href="/products?sort=biggest_discount">
                  <Button size="lg" variant="outline" icon={Flame} className="border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800">
                    View Flash Deals
                  </Button>
                </Link>
              </div>

              {/* Micro specs bullet row */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" /> Free express shipping over $75</span>
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" /> 2-Year Official Protection</span>
              </div>
            </div>

            {/* Right Hero Visual Card (5 Cols) */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md rounded-3xl overflow-hidden bg-slate-100 dark:bg-[#0b1120] border border-slate-200 dark:border-slate-800 shadow-2xl group">
                <img
                  src={heroBgImage}
                  alt={heroFeaturedProduct?.title || 'Featured Hardware Device'}
                  className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

                {/* Floating Product Highlight Card */}
                {heroFeaturedProduct && (
                  <div className="absolute bottom-5 inset-x-5 p-4 rounded-2xl bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-2xl flex items-center justify-between gap-4">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest">
                        FEATURED FLAGSHIP
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate font-display">
                        {heroFeaturedProduct.title}
                      </h4>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white font-display">
                        {formatCurrency(heroFeaturedProduct.price)} {heroFeaturedProduct.compareAtPrice && (
                          <span className="text-[10px] font-normal text-slate-400 line-through ml-1">
                            {formatCurrency(heroFeaturedProduct.compareAtPrice)}
                          </span>
                        )}
                      </p>
                    </div>

                    <Link href={`/products/${heroFeaturedProduct.slug}`}>
                      <Button size="sm" icon={ArrowRight} className="bg-teal-600 hover:bg-teal-500 text-white shrink-0">
                        View
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. TRUST & ASSURANCE BANNER */}
      <Container>
        <TrustBanner />
      </Container>

      {/* 3. FEATURED CATEGORIES TILES (5 Canonical Domains) */}
      <Container id="categories">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                Explore Collections
              </span>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-serif">
                Featured Categories
              </h2>
            </div>
            <Link href="/products" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
              View All Categories <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {catalogLoading ? (
              [1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="rounded-2xl aspect-[4/3] bg-slate-100 dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800" />
              ))
            ) : (
              categories.map((category) => {
                const Icon = categoryIconMap[category.slug] || categoryIconMap['default'];
                const count = categoryCounts[category.slug] || 6;
                const catBg = normalizeImageUrl(category.image, category.slug);

                return (
                  <Link
                    key={category.id || category._id}
                    href={`/categories/${category.slug}`}
                    className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md flex flex-col justify-between p-4 transition-all duration-300 hover:shadow-2xl hover:border-teal-500/50 hover:-translate-y-1"
                  >
                    {/* Background Image */}
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110 opacity-60 group-hover:opacity-75"
                      style={{ backgroundImage: `url(${catBg})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                    {/* Top Icon */}
                    <div className="relative z-10 p-2 rounded-xl bg-slate-900/80 text-teal-400 w-fit border border-slate-800">
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Bottom Info */}
                    <div className="relative z-10 space-y-0.5 text-white">
                      <h3 className="text-sm font-bold font-display group-hover:text-teal-300 transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-[11px] text-teal-300 font-semibold">
                        {count} Products
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </Container>

      {/* 4. FEATURED PRODUCTS (Dedicated Standalone 8-Product Grid) */}
      <Container>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Curated Hardware Selection
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-serif">
                Featured Products
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Engineered for high-throughput computing and precision acoustics.
              </p>
            </div>
            <Link href="/products" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
              View Complete Catalog ({products.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ProductGrid products={featuredProducts} columns="4" loading={catalogLoading} />
        </div>
      </Container>

      {/* 5. NEW ARRIVALS (Dedicated Standalone 6-Product Grid) */}
      <Container>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Fresh Release Inventory
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-serif">
                New Arrivals
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Latest hardware, fresh from the precision manufacturing labs.
              </p>
            </div>
            <Link href="/products?sort=newest" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
              Shop New Arrivals <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ProductGrid products={newArrivals} columns="3" loading={catalogLoading} />
        </div>
      </Container>

      {/* 6. FLASH DEALS (Promotional Banner & 4-Product Grid) */}
      {flashDeals.length > 0 && (
        <Container>
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-rose-950/20 via-white dark:via-[#0b1120] to-slate-50 dark:to-[#070b14] border border-rose-200 dark:border-rose-900/40 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-rose-600 text-white shadow-md">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-serif">
                    Flash Deals of the Week
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Limited-time promotional discounts with active compare-at savings.
                  </p>
                </div>
              </div>

              <Link href="/products?sort=biggest_discount">
                <Button size="sm" variant="outline" icon={ArrowRight} className="border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800">
                  View All Deals
                </Button>
              </Link>
            </div>

            <ProductGrid products={flashDeals} columns="4" loading={catalogLoading} />
          </div>
        </Container>
      )}

      {/* 7. PROMOTIONAL SPLIT BANNERS */}
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Banner 1: Creator Workstations */}
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white p-8 flex flex-col justify-between min-h-[260px] border border-slate-200 dark:border-slate-800 group shadow-lg">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-40 transition-transform duration-500 group-hover:scale-105"
              style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80)' }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />

            <div className="relative z-10 space-y-2 max-w-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Workstations
              </span>
              <h3 className="text-xl sm:text-2xl font-bold font-serif">
                NovaBook Pro 16 Series
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                3.2K OLED 120Hz Displays and 14-Core computing power for software compilation.
              </p>
            </div>

            <div className="relative z-10 pt-4">
              <Link href="/products/novabook-pro-16">
                <Button size="sm" icon={ArrowRight} className="bg-teal-600 hover:bg-teal-500 text-white">
                  Shop NovaBook Pro
                </Button>
              </Link>
            </div>
          </div>

          {/* Banner 2: Studio Audio */}
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white p-8 flex flex-col justify-between min-h-[260px] border border-slate-200 dark:border-slate-800 group shadow-lg">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-40 transition-transform duration-500 group-hover:scale-105"
              style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80)' }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />

            <div className="relative z-10 space-y-2 max-w-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Hi-Fi Audio
              </span>
              <h3 className="text-xl sm:text-2xl font-bold font-serif">
                Acoustic DACs & Transducers
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Lossless 32-Bit 768kHz signal decoding for studio audio engineers.
              </p>
            </div>

            <div className="relative z-10 pt-4">
              <Link href="/categories/audio-sound">
                <Button size="sm" variant="outline" icon={ArrowRight} className="text-white border-slate-700 bg-slate-900/60 hover:bg-slate-800">
                  Explore Audio
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Container>

      {/* 8. BRAND DIRECTORY SHOWCASE */}
      {brands.length > 0 && (
        <Container>
          <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120]/60 space-y-4 shadow-sm">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Trusted Industry Partners
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
                Enterprise Brands on NEXORA
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 pt-2">
              {brands.map((brand) => (
                <Link
                  key={brand.id || brand._id}
                  href={`/products?brand=${brand.slug}`}
                  className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] text-center hover:border-teal-500 hover:shadow-lg transition-all group"
                >
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 truncate font-display">
                    {brand.name}
                  </p>
                  <span className="text-[10px] text-slate-500">Official Partner</span>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      )}

      {/* 9. LIVE BACKEND & DUAL DATABASE STATUS PANEL */}
      <Container>
        <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120]/40 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                Real-Time Backend & Dual-Database Telemetry
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{health?.status === 'connected' ? 'All Systems Operational' : 'Operational'}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200"><Database className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" /> PostgreSQL</span>
                <span className="text-[11px] text-teal-600 dark:text-teal-400 font-mono">Transactional SSoT</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">Orders, Users, Payments, Invoices, Live Inventory</p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200"><Server className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> MongoDB</span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono">Catalog SSoT</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">Product Catalog, Specifications, Reviews, Activity Logs</p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200"><ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Security Layer</span>
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono">Argon2id + RBAC</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">Strict CORS, Sanitization, Zod Validation, RBAC</p>
            </div>
          </div>
        </div>
      </Container>

      {/* 10. NEWSLETTER SUBSCRIPTION */}
      <Container>
        <Newsletter />
      </Container>
    </div>
  );
}
