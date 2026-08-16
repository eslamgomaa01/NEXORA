import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Container from '../../../components/layout/Container';
import Breadcrumb from '../../../components/navigation/Breadcrumb';
import ProductGrid from '../../../components/product/ProductGrid';
import ProductDetailInteractive from './ProductDetailInteractive';
import { ApiService } from '../../../services/api';

async function fetchProduct(slug) {
  try {
    const res = await ApiService.products.getBySlug(slug);
    if (res.success && res.data?.product) {
      return res.data.product;
    }
  } catch (e) {
    console.error(`[ProductDetailPage] Error fetching product ${slug}:`, e);
  }
  return null;
}

async function fetchRelatedProducts(categorySlug, currentSlug) {
  try {
    const res = await ApiService.products.list({ categorySlug, limit: 5 });
    if (res.success && res.data?.products) {
      return res.data.products.filter((p) => p.slug !== currentSlug).slice(0, 4);
    }
  } catch (e) {}
  return [];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await fetchProduct(slug);

  if (!product) {
    return { title: 'Product Not Found — NEXORA Enterprise' };
  }

  return {
    title: `${product.title} — NEXORA Enterprise`,
    description: product.shortDescription || product.description,
    openGraph: {
      title: product.title,
      description: product.shortDescription,
      images: [{ url: product.images?.[0]?.url }]
    }
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = await fetchProduct(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await fetchRelatedProducts(product.category?.slug, slug);

  return (
    <Container className="py-8 space-y-12 bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Catalog', href: '/products' },
          { label: product.category?.name || 'Category', href: `/categories/${product.category?.slug || 'all'}` },
          { label: product.title, href: `/products/${product.slug}` }
        ]}
      />

      {/* Main Product Layout (Gallery + Interactive Buy Box with Variant Sync) */}
      <ProductDetailInteractive product={product} reviewsCount={product.ratings?.count || 12} />

      {/* Related Products Carousel */}
      {relatedProducts.length > 0 && (
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                Recommended For You
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white font-serif">
                Related Hardware & Accessories
              </h3>
            </div>
            <Link href="/products" className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">
              View All Catalog
            </Link>
          </div>

          <ProductGrid products={relatedProducts} columns="4" />
        </div>
      )}
    </Container>
  );
}
