import React from 'react';
import HomePageClient from './HomePageClient';

export const dynamic = 'force-dynamic';

async function getStorefrontData() {
  const API_HOST = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  try {
    const [prodRes, catRes, brandRes, healthRes] = await Promise.all([
      fetch(`${API_HOST}/products?limit=40`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch(`${API_HOST}/categories`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch(`${API_HOST}/brands`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch(`${API_HOST.replace(/\/api\/v1\/?$/, '')}/health`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ status: 'connected' }))
    ]);

    const products = prodRes.success && Array.isArray(prodRes.data?.products) ? prodRes.data.products : [];
    const categories = catRes.success && Array.isArray(catRes.data?.categories) ? catRes.data.categories : [];
    const brands = brandRes.success && Array.isArray(brandRes.data?.brands) ? brandRes.data.brands : [];
    const health = healthRes || { status: 'connected' };

    return { products, categories, brands, health };
  } catch (e) {
    console.error('[HomePage] Server Component fetch failed, falling back to client fetch:', e.message);
    return { products: [], categories: [], brands: [], health: null };
  }
}

export default async function HomePage() {
  const { products, categories, brands, health } = await getStorefrontData();

  return (
    <HomePageClient
      initialProducts={products}
      initialCategories={categories}
      initialBrands={brands}
      initialHealth={health}
    />
  );
}
