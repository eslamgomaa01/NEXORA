/**
 * NEXORA Enterprise — Mock Brands Dataset
 */

export const mockBrands = [
  { id: 'brand-1', name: 'AuraTech Audio', slug: 'auratech-audio', count: 18 },
  { id: 'brand-2', name: 'NovaCore Systems', slug: 'novacore-systems', count: 24 },
  { id: 'brand-3', name: 'PulseFit Labs', slug: 'pulsefit-labs', count: 15 },
  { id: 'brand-4', name: 'Lumina Home', slug: 'lumina-home', count: 19 },
  { id: 'brand-5', name: 'Vortex Gaming', slug: 'vortex-gaming', count: 22 },
  { id: 'brand-6', name: 'OptiView Optics', slug: 'optiview-optics', count: 12 },
  { id: 'brand-7', name: 'ChargeCraft', slug: 'chargecraft', count: 30 },
  { id: 'brand-8', name: 'MinimalDesk Co.', slug: 'minimaldesk-co', count: 14 }
];

export function getBrandBySlug(slug) {
  return mockBrands.find((b) => b.slug === slug) || null;
}
