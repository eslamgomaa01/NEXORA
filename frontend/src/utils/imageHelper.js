/**
 * AuraCommerce Enterprise - Frontend Image Helper & Normalizer
 * Provides category-aware fallback resolution, URL normalization, and gallery hydration.
 */

export const CATEGORY_FALLBACK_IMAGES = {
  'audio-sound': 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
  'computing-laptops': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
  'wearables': 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80',
  'visual-displays': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
  'creator-gear': 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
  'default': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
};

/**
 * Get category-specific fallback image
 */
export function getCategoryFallbackImage(categorySlug = '') {
  const slug = (typeof categorySlug === 'string' ? categorySlug : categorySlug?.slug || '').toLowerCase();
  return CATEGORY_FALLBACK_IMAGES[slug] || CATEGORY_FALLBACK_IMAGES['default'];
}

/**
 * Normalize image URL (handles absolute, relative, upload endpoints, and missing data)
 */
export function normalizeImageUrl(img, categorySlug = '') {
  if (!img) return getCategoryFallbackImage(categorySlug);

  const rawUrl = typeof img === 'object' ? img.url : img;
  if (!rawUrl || typeof rawUrl !== 'string') return getCategoryFallbackImage(categorySlug);

  const trimmed = rawUrl.trim();
  if (!trimmed) return getCategoryFallbackImage(categorySlug);

  // Absolute URLs (Unsplash, CloudFront, S3, external)
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  // Backend uploaded assets (/uploads/...)
  if (trimmed.startsWith('/uploads/')) {
    const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const baseUrl = apiHost.replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '');
    return `${baseUrl}${trimmed}`;
  }

  // Local public paths (/images/...)
  return trimmed;
}

/**
 * Get primary image for product card or thumbnail
 */
export function getProductPrimaryImage(product) {
  if (!product) return CATEGORY_FALLBACK_IMAGES['default'];

  const categorySlug = product.category?.slug || '';
  const firstImage = product.images?.[0];
  return normalizeImageUrl(firstImage, categorySlug);
}

/**
 * Get secondary hover image for product card
 */
export function getProductSecondaryImage(product) {
  if (!product) return CATEGORY_FALLBACK_IMAGES['default'];

  const categorySlug = product.category?.slug || '';
  const secondImage = product.images?.[1];
  if (secondImage) {
    return normalizeImageUrl(secondImage, categorySlug);
  }

  return getProductPrimaryImage(product);
}

/**
 * Get normalized gallery array for product detail page
 */
export function getProductGallery(product) {
  if (!product || !Array.isArray(product.images) || product.images.length === 0) {
    const categorySlug = product?.category?.slug || '';
    const fallback = getCategoryFallbackImage(categorySlug);
    return [{ url: fallback, alt: product?.title || 'Product Image', isPrimary: true }];
  }

  const categorySlug = product.category?.slug || '';
  return product.images.map((img, idx) => ({
    url: normalizeImageUrl(img, categorySlug),
    alt: (typeof img === 'object' && img.alt) || `${product.title} - View ${idx + 1}`,
    isPrimary: idx === 0 || (typeof img === 'object' && img.isPrimary)
  }));
}
