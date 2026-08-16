/**
 * NEXORA Enterprise — Mock Category Taxonomy Dataset
 * Strictly structured to match MongoDB Category Schema
 */

export const mockCategories = [
  {
    id: 'cat-audio',
    name: 'Audio & Sound',
    slug: 'audio-sound',
    description: 'Studio-grade headphones, wireless earbuds, and high-fidelity sound systems.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    itemCount: 48,
    featured: true,
    subcategories: [
      { name: 'Over-Ear Headphones', slug: 'over-ear-headphones' },
      { name: 'Wireless Earbuds', slug: 'wireless-earbuds' },
      { name: 'Noise-Cancelling', slug: 'noise-cancelling' },
      { name: 'Hi-Fi Speakers', slug: 'hi-fi-speakers' },
      { name: 'Audio DACs & Amps', slug: 'audio-dacs-amps' }
    ]
  },
  {
    id: 'cat-computing',
    name: 'Computing & Laptops',
    slug: 'computing-laptops',
    description: 'Ultra-thin laptops, high-performance workstations, and developer hardware.',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
    itemCount: 64,
    featured: true,
    subcategories: [
      { name: 'Ultrabooks', slug: 'ultrabooks' },
      { name: 'Creator Laptops', slug: 'creator-laptops' },
      { name: 'Mechanical Keyboards', slug: 'mechanical-keyboards' },
      { name: '4K & OLED Monitors', slug: 'monitors' },
      { name: 'Docking Stations', slug: 'docking-stations' }
    ]
  },
  {
    id: 'cat-wearables',
    name: 'Wearable Tech',
    slug: 'wearable-tech',
    description: 'Smartwatches, biometric fitness trackers, and augmented wellness devices.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    itemCount: 36,
    featured: true,
    subcategories: [
      { name: 'Smartwatches', slug: 'smartwatches' },
      { name: 'Fitness Bands', slug: 'fitness-bands' },
      { name: 'Smart Rings', slug: 'smart-rings' },
      { name: 'Replacement Straps', slug: 'replacement-straps' }
    ]
  },
  {
    id: 'cat-smart-home',
    name: 'Smart Home Devices',
    slug: 'smart-home',
    description: 'Intelligent lighting, environmental climate controls, and smart security.',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=600&q=80',
    itemCount: 42,
    featured: true,
    subcategories: [
      { name: 'Smart Lighting', slug: 'smart-lighting' },
      { name: 'Security Cameras', slug: 'security-cameras' },
      { name: 'Smart Thermostats', slug: 'smart-thermostats' },
      { name: 'Voice Assistants', slug: 'voice-assistants' }
    ]
  },
  {
    id: 'cat-photography',
    name: 'Cameras & Photography',
    slug: 'cameras-photography',
    description: 'Mirrorless cameras, prime cinema lenses, gimbals, and studio lighting.',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
    itemCount: 29,
    featured: false,
    subcategories: [
      { name: 'Mirrorless Bodies', slug: 'mirrorless-bodies' },
      { name: 'Prime Lenses', slug: 'prime-lenses' },
      { name: 'Stabilizers & Gimbals', slug: 'stabilizers-gimbals' },
      { name: 'Memory & Storage', slug: 'camera-storage' }
    ]
  },
  {
    id: 'cat-gaming',
    name: 'Gaming Gear',
    slug: 'gaming-gear',
    description: 'Ergonomic gaming mice, rapid-trigger keyboards, and low-latency headsets.',
    image: 'https://images.unsplash.com/photo-1612287233209-6447c458e0a3?auto=format&fit=crop&w=600&q=80',
    itemCount: 52,
    featured: true,
    subcategories: [
      { name: 'Wireless Gaming Mice', slug: 'gaming-mice' },
      { name: 'Hall-Effect Keyboards', slug: 'gaming-keyboards' },
      { name: 'Spatial Audio Headsets', slug: 'gaming-headsets' },
      { name: 'Gaming Controllers', slug: 'controllers' }
    ]
  },
  {
    id: 'cat-accessories',
    name: 'Mobile Accessories',
    slug: 'mobile-accessories',
    description: 'GaN fast chargers, magnetic wireless power banks, and braided cables.',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80',
    itemCount: 75,
    featured: false,
    subcategories: [
      { name: 'GaN Fast Chargers', slug: 'gan-chargers' },
      { name: 'MagSafe Power Banks', slug: 'power-banks' },
      { name: 'Braided USB-C Cables', slug: 'cables' },
      { name: 'Protective Cases', slug: 'cases' }
    ]
  },
  {
    id: 'cat-office',
    name: 'Office & Desk Setup',
    slug: 'office-desk-setup',
    description: 'Ergonomic desk mats, aluminum laptop stands, and cable management systems.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    itemCount: 31,
    featured: false,
    subcategories: [
      { name: 'Aluminum Laptop Stands', slug: 'laptop-stands' },
      { name: 'Vegan Leather Desk Mats', slug: 'desk-mats' },
      { name: 'Monitor Arms', slug: 'monitor-arms' },
      { name: 'Desk Lamps & Lightbars', slug: 'desk-lighting' }
    ]
  }
];

export function getCategoryBySlug(slug) {
  return mockCategories.find((cat) => cat.slug === slug) || null;
}
