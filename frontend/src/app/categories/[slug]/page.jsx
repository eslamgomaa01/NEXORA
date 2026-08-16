import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Container from '../../../components/layout/Container';
import Breadcrumb from '../../../components/navigation/Breadcrumb';
import ProductGrid from '../../../components/product/ProductGrid';
import { ApiService } from '../../../services/api';
import { normalizeImageUrl } from '../../../utils/imageHelper';
import { ArrowRight, Sparkles } from 'lucide-react';

async function fetchCategoryData(slug) {
  try {
    const [catRes, prodRes, allCatsRes] = await Promise.all([
      ApiService.categories.getBySlug(slug),
      ApiService.products.list({ categorySlug: slug, limit: 30 }),
      ApiService.categories.list()
    ]);

    const category = catRes.success && catRes.data?.category ? catRes.data.category : null;
    const products = prodRes.success && prodRes.data?.products ? prodRes.data.products : [];
    const allCategories = allCatsRes.success && allCatsRes.data?.categories ? allCatsRes.data.categories : [];

    return { category, products, allCategories };
  } catch (e) {
    return { category: null, products: [], allCategories: [] };
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { category } = await fetchCategoryData(slug);

  if (!category) {
    return { title: 'Category Not Found — NEXORA Enterprise' };
  }

  return {
    title: `${category.name} Collection — NEXORA Enterprise`,
    description: category.description,
    openGraph: {
      title: `${category.name} — NEXORA`,
      description: category.description
    }
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const { category, products, allCategories } = await fetchCategoryData(slug);

  if (!category) {
    notFound();
  }

  const categoryBgImage = normalizeImageUrl(category.image, category.slug);

  return (
    <Container className="py-8 space-y-10 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      <Breadcrumb
        items={[
          { label: 'Storefront', href: '/' },
          { label: 'Hardware Catalog', href: '/products' },
          { label: category.name, href: `/categories/${category.slug}` }
        ]}
      />

      {/* Category Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white p-8 md:p-12 border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url(${categoryBgImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070b14] via-[#070b14]/80 to-transparent" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
            <Sparkles className="w-3.5 h-3.5" /> Department Collection
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            {category.name}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
            {category.description}
          </p>

          {/* Subcategory Pills */}
          {category.subcategories && category.subcategories.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {category.subcategories.map((sub, idx) => (
                <Link
                  key={idx}
                  href={`/products?category=${category.slug}&sub=${sub.slug || sub.name?.toLowerCase().replace(/\s+/g, '-')}`}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-teal-950/80 text-slate-200 hover:text-teal-300 border border-slate-700/60 text-xs font-medium backdrop-blur-md transition-colors"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Products Grid Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-serif">
              {category.name} Products ({products.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verified catalog items in stock with PostgreSQL authoritative pricing & inventory.
            </p>
          </div>

          <Link
            href="/products"
            className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
          >
            All Products <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <ProductGrid
          products={products}
          columns="4"
          emptyTitle={`No products found in ${category.name}`}
          emptyDescription="Check back soon as we continuously expand our catalog."
        />
      </div>

      {/* Other Categories Explorer */}
      <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif">
          Explore More Departments
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {allCategories
            .filter((c) => c.slug !== slug)
            .slice(0, 4)
            .map((cat) => (
              <Link
                key={cat.id || cat._id}
                href={`/categories/${cat.slug}`}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] hover:border-teal-500 hover:shadow-lg transition-all text-center group shadow-sm"
              >
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 truncate font-display">
                  {cat.name}
                </h4>
                <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold mt-1 block">View Collection</span>
              </Link>
            ))}
        </div>
      </div>
    </Container>
  );
}
