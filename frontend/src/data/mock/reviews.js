/**
 * NEXORA Enterprise — Mock Product Reviews Dataset
 * Follows MongoDB Review Schema
 */

export const mockReviews = [
  {
    id: 'rev-1',
    productSlug: 'aurasound-pro-wireless-headphones',
    userName: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    date: '2026-07-28',
    title: 'Unrivaled noise cancellation and acoustic clarity',
    comment: 'The hybrid active noise cancellation on these headphones is genuinely remarkable. In a noisy open office or on flights, the ambient roar completely disappears. Battery life easily exceeded the rated 38 hours.',
    isVerifiedPurchase: true,
    helpfulCount: 42
  },
  {
    id: 'rev-2',
    productSlug: 'aurasound-pro-wireless-headphones',
    userName: 'Marcus Chen',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    date: '2026-07-14',
    title: 'Exceeded all expectations for audiophile fidelity',
    comment: 'Soundstage is expansive, bass response is tight and controlled without muddying the mids. The aluminum swivel hinges feel built to last a decade.',
    isVerifiedPurchase: true,
    helpfulCount: 19
  },
  {
    id: 'rev-3',
    productSlug: 'aurasound-pro-wireless-headphones',
    userName: 'Sarah Jenkins',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: 4,
    date: '2026-06-30',
    title: 'Great headphones, slightly firm clamping pressure at first',
    comment: 'Audio quality is 10/10. The memory foam ear cushions softened up nicely after 3 days of use. Multipoint Bluetooth switching between my laptop and phone is seamless.',
    isVerifiedPurchase: true,
    helpfulCount: 8
  },
  {
    id: 'rev-4',
    productSlug: 'novabook-pro-16-creator-laptop',
    userName: 'David Miller',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    date: '2026-08-01',
    title: 'A powerhouse for 4K video rendering and software compilation',
    comment: 'Thermally superior to any workstation laptop I have owned. Compiling large Node/Rust monorepos takes seconds, and the 120Hz Liquid Retina display is perfectly color-calibrated out of the box.',
    isVerifiedPurchase: true,
    helpfulCount: 35
  }
];

export function getReviewsByProductSlug(slug) {
  const reviews = mockReviews.filter((r) => r.productSlug === slug);
  if (reviews.length > 0) return reviews;
  // Fallback generic reviews for any product
  return [
    {
      id: `rev-gen-1-${slug}`,
      productSlug: slug,
      userName: 'Verified Customer',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      rating: 5,
      date: '2026-08-05',
      title: 'Exceptional build quality and performance',
      comment: 'Arrived in pristine packaging within 2 business days. The attention to ergonomic detail and finish quality is top notch. Highly recommended!',
      isVerifiedPurchase: true,
      helpfulCount: 14
    },
    {
      id: `rev-gen-2-${slug}`,
      productSlug: slug,
      userName: 'Tech Enthusiast',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80',
      rating: 5,
      date: '2026-07-22',
      title: 'Worth every single penny',
      comment: 'Seamless integration with my daily workflow. Works exactly as described with premium materials and dependable battery/hardware performance.',
      isVerifiedPurchase: true,
      helpfulCount: 9
    }
  ];
}
