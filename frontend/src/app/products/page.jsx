'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Container from '../../components/layout/Container';
import Breadcrumb from '../../components/navigation/Breadcrumb';
import ProductGrid from '../../components/product/ProductGrid';
import { Pagination } from '../../components/navigation/Breadcrumb';
import Card, { CardBody } from '../../components/cards/Card';
import { ApiService } from '../../services/api';
import { 
  Filter, 
  SlidersHorizontal, 
  Grid, 
  List, 
  X, 
  Check, 
  Search, 
  Star, 
  RotateCcw 
} from 'lucide-react';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL state params
  const initialCategory = searchParams.get('category') || '';
  const initialBrand = searchParams.get('brand') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'featured';

  // Live Data States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);

  // Layout & Pagination States
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const itemsPerPage = 12;

  // Sync state if URL searchParams change
  useEffect(() => {
    const cat = searchParams.get('category') || '';
    const br = searchParams.get('brand') || '';
    const q = searchParams.get('search') || '';
    const s = searchParams.get('sort') || 'featured';

    setSelectedCategory(cat);
    setSelectedBrand(br);
    setSearchQuery(q);
    setSortBy(s);
  }, [searchParams]);

  // Load live catalog, categories, and brands
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        const [prodRes, catRes, brandRes] = await Promise.all([
          ApiService.products.list({ limit: 100 }),
          ApiService.categories.list(),
          ApiService.brands.list()
        ]);

        if (isMounted) {
          if (prodRes.success && Array.isArray(prodRes.data?.products)) {
            setProducts(prodRes.data.products);
            setTotalCount(prodRes.data.pagination?.total || prodRes.data.products.length);
          }
          if (catRes.success && Array.isArray(catRes.data?.categories)) {
            setCategories(catRes.data.categories);
          }
          if (brandRes.success && Array.isArray(brandRes.data?.brands)) {
            setBrands(brandRes.data.brands);
          }
        }
      } catch (e) {
        console.error('[ProductsPage] Failed to fetch catalog data:', e);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => { isMounted = false; };
  }, []);

  // Filter and Sort Pipeline
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Category filter
      if (selectedCategory && product.category?.slug !== selectedCategory) {
        return false;
      }

      // Brand filter
      if (selectedBrand && product.brand?.slug !== selectedBrand) {
        return false;
      }

      // Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = product.title?.toLowerCase().includes(q);
        const matchesBrand = product.brand?.name?.toLowerCase().includes(q);
        const matchesCategory = product.category?.name?.toLowerCase().includes(q);
        const matchesDesc = product.description?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesBrand && !matchesCategory && !matchesDesc) {
          return false;
        }
      }

      // Price Range filter
      const price = product.price;
      if (minPrice !== '' && !isNaN(Number(minPrice)) && price < Number(minPrice)) {
        return false;
      }
      if (maxPrice !== '' && !isNaN(Number(maxPrice)) && price > Number(maxPrice)) {
        return false;
      }

      // Stock filter
      if (inStockOnly && (!product.isAvailable || product.stockQuantity <= 0)) {
        return false;
      }

      // Sale filter
      if (onSaleOnly) {
        const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
        if (!hasDiscount) return false;
      }

      // Rating filter
      if (minRating > 0) {
        const rating = product.ratings?.average || 0;
        if (rating < minRating) return false;
      }

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return (a.price || 0) - (b.price || 0);
        case 'price_desc':
          return (b.price || 0) - (a.price || 0);
        case 'rating':
          return (b.ratings?.average || 0) - (a.ratings?.average || 0);
        case 'newest':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case 'biggest_discount': {
          const discountA = a.compareAtPrice ? (a.compareAtPrice - a.price) / a.compareAtPrice : 0;
          const discountB = b.compareAtPrice ? (b.compareAtPrice - b.price) / b.compareAtPrice : 0;
          return discountB - discountA;
        }
        case 'featured':
        default:
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      }
    });
  }, [
    products,
    selectedCategory,
    selectedBrand,
    searchQuery,
    sortBy,
    minPrice,
    maxPrice,
    inStockOnly,
    onSaleOnly,
    minRating
  ]);

  // Paginated Results
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  const resetAllFilters = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setOnSaleOnly(false);
    setMinRating(0);
    setSortBy('featured');
    setCurrentPage(1);
    router.push('/products');
  };

  const hasActiveFilters = Boolean(
    selectedCategory ||
    selectedBrand ||
    searchQuery ||
    minPrice !== '' ||
    maxPrice !== '' ||
    minRating > 0 ||
    inStockOnly ||
    onSaleOnly
  );

  return (
    <Container className="py-8 space-y-8 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Storefront', href: '/' },
          { label: 'Hardware Catalog', href: '/products' },
          ...(selectedCategory
            ? [{ label: categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory, href: `/products?category=${selectedCategory}` }]
            : [])
        ]}
      />

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
            Commercial Hardware Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-serif tracking-tight">
            {selectedCategory
              ? categories.find((c) => c.slug === selectedCategory)?.name || 'Selected Category'
              : 'All Electronics & Hardware'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Showing <span className="font-semibold text-slate-900 dark:text-white">{filteredProducts.length}</span> verified devices & accessories
          </p>
        </div>

        {/* Top Control Bar (Search + Sort + View Mode) */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Search */}
          <div className="relative min-w-[220px]">
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="featured">Sort: Featured First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="newest">Newest Arrivals</option>
            <option value="biggest_discount">Promotional Deals</option>
          </select>

          {/* View Mode Toggle */}
          <div className="hidden sm:inline-flex rounded-xl p-0.5 border border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-[#0f172a]">
            <button
              onClick={() => setViewMode('grid')}
              type="button"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              type="button"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Filter Trigger Button */}
          <button
            onClick={() => setMobileFiltersOpen(true)}
            type="button"
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0f172a]"
          >
            <Filter className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            Filters {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />}
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Active Filters:</span>

          {selectedCategory && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
              Category: {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
              <button onClick={() => setSelectedCategory('')} type="button" className="hover:text-rose-500">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedBrand && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
              Brand: {brands.find((b) => b.slug === selectedBrand)?.name || selectedBrand}
              <button onClick={() => setSelectedBrand('')} type="button" className="hover:text-rose-500">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
              Search: &quot;{searchQuery}&quot;
              <button onClick={() => setSearchQuery('')} type="button" className="hover:text-rose-500">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {minRating > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              Rating: {minRating}+ Stars
              <button onClick={() => setMinRating(0)} type="button" className="hover:text-rose-500">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {onSaleOnly && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              On Sale Only
              <button onClick={() => setOnSaleOnly(false)} type="button" className="hover:text-rose-500">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            onClick={resetAllFilters}
            type="button"
            className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 ml-2"
          >
            <RotateCcw className="w-3 h-3" /> Clear All
          </button>
        </div>
      )}

      {/* Main Catalog Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block space-y-6">
          <Card>
            <CardBody className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" /> Filter Catalog
                </span>
                {hasActiveFilters && (
                  <button
                    onClick={resetAllFilters}
                    type="button"
                    className="text-[11px] text-teal-600 dark:text-teal-400 hover:underline font-medium"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Categories */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Categories</h4>
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <button
                    onClick={() => setSelectedCategory('')}
                    type="button"
                    className={`w-full text-left py-1 px-2 rounded-md transition-colors flex items-center justify-between ${
                      selectedCategory === ''
                        ? 'font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>All Categories</span>
                    <span>{products.length}</span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id || cat._id}
                      onClick={() => setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug)}
                      type="button"
                      className={`w-full text-left py-1 px-2 rounded-md transition-colors flex items-center justify-between ${
                        selectedCategory === cat.slug
                          ? 'font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-[11px] text-slate-400">
                        {products.filter((p) => p.category?.slug === cat.slug).length || ''}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Brand</h4>
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 max-h-40 overflow-y-auto pr-1">
                  {brands.map((brand) => (
                    <label key={brand.id || brand._id} className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={selectedBrand === brand.slug}
                        onChange={() => setSelectedBrand(selectedBrand === brand.slug ? '' : brand.slug)}
                        className="rounded text-teal-600 border-slate-300 dark:border-slate-700"
                      />
                      <span className="truncate">{brand.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Price Range ($)</h4>
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Availability & Deals */}
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded text-teal-600 border-slate-300 dark:border-slate-700"
                  />
                  <span>In Stock Only</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onSaleOnly}
                    onChange={(e) => setOnSaleOnly(e.target.checked)}
                    className="rounded text-teal-600 border-slate-300 dark:border-slate-700"
                  />
                  <span>Promotional Discount</span>
                </label>
              </div>

              {/* Minimum Customer Rating */}
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Customer Rating</h4>
                <div className="space-y-1 text-xs">
                  {[4, 3].map((stars) => (
                    <button
                      key={stars}
                      onClick={() => setMinRating(minRating === stars ? 0 : stars)}
                      type="button"
                      className={`w-full flex items-center gap-1.5 py-1 px-2 rounded-md ${
                        minRating === stars ? 'bg-amber-50 dark:bg-amber-950/60 font-bold text-amber-700 dark:text-amber-300' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{stars}+ Stars & above</span>
                    </button>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        </aside>

        {/* Products Grid & Results Area (3 Cols) */}
        <main className="lg:col-span-3 space-y-6">
          <ProductGrid
            products={paginatedProducts}
            columns={viewMode === 'grid' ? '3' : '1'}
            loading={loading}
            emptyMessage={
              hasActiveFilters
                ? 'No hardware matched your active filters. Try clearing filter terms.'
                : 'No products currently in stock for this collection.'
            }
          />

          {/* Pagination Controls */}
          {!loading && totalPages > 1 && (
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setMobileFiltersOpen(false)} />
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white dark:bg-slate-900 shadow-2xl p-6 overflow-y-auto space-y-6 z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white">Filter Catalog</h3>
              <button onClick={() => setMobileFiltersOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Categories</h4>
              <div className="space-y-1 text-xs">
                {categories.map((cat) => (
                  <button
                    key={cat.id || cat._id}
                    onClick={() => {
                      setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug);
                      setMobileFiltersOpen(false);
                    }}
                    className={`w-full text-left py-1 px-2 rounded-md ${selectedCategory === cat.slug ? 'bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 font-bold' : ''}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <button
                onClick={() => {
                  resetAllFilters();
                  setMobileFiltersOpen(false);
                }}
                className="w-full py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-teal-600 border-t-transparent animate-spin" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
