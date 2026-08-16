/**
 * NEXORA Enterprise — Configurable Demo Content & Disclaimers
 * Centralized repository for storefront banners, guarantees, and policies.
 */

export const demoConfig = {
  announcements: [
    { id: 'ann-1', text: 'Free standard shipping on orders over $75 across all categories', link: '/products' },
    { id: 'ann-2', text: 'Next-Gen Tech Showcase: Up to 35% off selected audio & computing gear', link: '/products?sort=biggest_discount' },
    { id: 'ann-3', text: 'Enterprise Dual-Database architecture powered by PostgreSQL & MongoDB', link: '/admin' }
  ],

  trustPoints: [
    {
      id: 'trust-shipping',
      icon: 'Truck',
      title: 'Free Express Shipping',
      subtitle: 'On all orders over $75'
    },
    {
      id: 'trust-returns',
      icon: 'RotateCcw',
      title: '30-Day Hassle-Free Returns',
      subtitle: 'Easy return policy'
    },
    {
      id: 'trust-warranty',
      icon: 'ShieldCheck',
      title: '2-Year Official Protection',
      subtitle: 'Comprehensive manufacturer warranty'
    },
    {
      id: 'trust-support',
      icon: 'Headphones',
      title: '24/7 Dedicated Support',
      subtitle: 'Live technical customer care'
    }
  ],

  disclaimers: {
    demoNotice: 'NEXORA is an enterprise demonstration & portfolio project. Transactions and policies are simulated for evaluation purposes.',
    pricingAuthority: 'Transactional totals, discounts, and inventory decrements are authoritatively computed on the PostgreSQL backend.',
    freeShippingThreshold: 75.00
  },

  coupons: [
    { code: 'NEXORA10', discountPercent: 10, description: '10% off your entire order' },
    { code: 'WELCOME20', discountPercent: 20, description: '20% off for new customers' },
    { code: 'FREESHIP', freeShipping: true, description: 'Free shipping on any order amount' }
  ]
};
