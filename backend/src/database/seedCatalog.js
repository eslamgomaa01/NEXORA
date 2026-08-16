const ProductsService = require('../services/products.service');
const CategoriesService = require('../services/categories.service');
const BrandsService = require('../services/brands.service');
const Product = require('../models/mongodb/Product');
const Category = require('../models/mongodb/Category');
const Brand = require('../models/mongodb/Brand');
const PostgresClient = require('./postgresClient');
const logger = require('../utils/logger');

const SEED_CATEGORIES = [
  {
    name: 'Audio & Sound',
    slug: 'audio-sound',
    description: 'High-fidelity spatial studio headphones, ANC earbuds, desktop DAC amplifiers, and nearfield monitors.',
    icon: 'headphones',
    featured: true,
    order: 1,
    image: { url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'Audio Category' },
    seo: { metaTitle: 'Audio & Sound Gear | AuraCommerce', metaDescription: 'Studio headphones, earbuds, DACs and acoustics.' }
  },
  {
    name: 'Computing & Laptops',
    slug: 'computing-laptops',
    description: 'Next-generation creator laptops, workstations, compact desktops, and high-performance silicon chips.',
    icon: 'laptop',
    featured: true,
    order: 2,
    image: { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'Computing Category' },
    seo: { metaTitle: 'Computing & Laptops | AuraCommerce', metaDescription: 'High-performance computing devices and workstations.' }
  },
  {
    name: 'Wearable Tech',
    slug: 'wearables',
    description: 'Biometric health monitors, titanium smartwatches, fitness bands, and tactile smart rings.',
    icon: 'watch',
    featured: true,
    order: 3,
    image: { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80', alt: 'Wearables Category' },
    seo: { metaTitle: 'Wearable Technology | AuraCommerce', metaDescription: 'Smartwatches, rings, and health wearables.' }
  },
  {
    name: 'Visual & Displays',
    slug: 'visual-displays',
    description: 'Color-calibrated 4K OLED creator monitors, 49" ultrawide displays, HDR panels, and studio arms.',
    icon: 'monitor',
    featured: true,
    order: 4,
    image: { url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: 'Visual Displays' },
    seo: { metaTitle: 'Visual & Displays | AuraCommerce', metaDescription: 'Professional OLED and ultrawide monitors.' }
  },
  {
    name: 'Creator & Studio Gear',
    slug: 'creator-gear',
    description: 'Mechanical keypads, broadcast condenser microphones, streaming decks, and studio lighting.',
    icon: 'mic',
    featured: true,
    order: 5,
    image: { url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', alt: 'Creator Studio' },
    seo: { metaTitle: 'Creator & Studio Gear | AuraCommerce', metaDescription: 'Broadcast microphones, decks, and studio peripherals.' }
  }
];

const SEED_BRANDS = [
  {
    name: 'AuraAudio',
    slug: 'auraaudio',
    description: 'Precision acoustics and acoustic engineering lab.',
    website: 'https://auracommerce.io/brands/auraaudio',
    featured: true
  },
  {
    name: 'NovaTech',
    slug: 'novatech',
    description: 'Ultra-thin mobile computing and silicon workstation design.',
    website: 'https://auracommerce.io/brands/novatech',
    featured: true
  },
  {
    name: 'ChronoCraft',
    slug: 'chronocraft',
    description: 'Aerospace-grade biometric smart wearables and titanium chronographs.',
    website: 'https://auracommerce.io/brands/chronocraft',
    featured: true
  },
  {
    name: 'LumixPro',
    slug: 'lumixpro',
    description: 'Professional visual display panels and studio reference monitors.',
    website: 'https://auracommerce.io/brands/lumixpro',
    featured: true
  },
  {
    name: 'ApexKey',
    slug: 'apexkey',
    description: 'Artisanal mechanical keyboards, streaming decks, and tactile switches.',
    website: 'https://auracommerce.io/brands/apexkey',
    featured: true
  }
];

const SEED_PRODUCTS = [
  // ==========================================
  // CATEGORY 1: Audio & Sound (6 Products)
  // ==========================================
  {
    title: 'AuraSound Pro Wireless Headphones',
    slug: 'aurasound-pro-wireless',
    shortDescription: 'Studio-grade acoustic transparency with active noise cancelation and 40h continuous playback.',
    description: 'Engineered for audio engineers, music producers, and acoustic purists. Features custom 45mm beryllium drivers, lossless high-res 24-bit/96kHz wireless streaming, adaptive ambient spatial sound, and aircraft-grade aluminum hinges.',
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 299.00,
    compareAtPrice: 349.00,
    baseStock: 45,
    baseSku: 'AURA-SND-BASE',
    badge: 'featured',
    featured: true,
    tags: ['audio', 'headphones', 'wireless', 'anc', 'lossless'],
    images: [
      { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Pro Wireless Matte Obsidian Black', isPrimary: true, order: 1 },
      { url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Pro Arctic Platinum Silver', isPrimary: false, order: 2 },
      { url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Pro Midnight Cobalt Blue on Studio Stand', isPrimary: false, order: 3 }
    ],
    variants: [
      {
        sku: 'AURA-SND-BLK',
        name: 'Matte Obsidian Black',
        price: 299.00,
        compareAtPrice: 349.00,
        stock: 25,
        attributes: { color: 'Obsidian Black', edition: 'Standard' },
        images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', alt: 'Black Edition' }]
      },
      {
        sku: 'AURA-SND-SLV',
        name: 'Arctic Platinum Silver',
        price: 319.00,
        compareAtPrice: 369.00,
        stock: 15,
        attributes: { color: 'Arctic Silver', edition: 'Signature' },
        images: [{ url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80', alt: 'Silver Edition' }]
      },
      {
        sku: 'AURA-SND-BLU',
        name: 'Midnight Cobalt Blue',
        price: 329.00,
        compareAtPrice: 379.00,
        stock: 5,
        attributes: { color: 'Cobalt Blue', edition: 'Limited' },
        images: [{ url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80', alt: 'Blue Edition' }]
      }
    ],
    specifications: [
      { group: 'Acoustics', key: 'Driver Size', value: '45mm Beryllium Diaphragm' },
      { group: 'Acoustics', key: 'Frequency Response', value: '5Hz - 45,000Hz' },
      { group: 'Battery', key: 'Playtime', value: '40 Hours (ANC On) / 55 Hours (ANC Off)' },
      { group: 'Connectivity', key: 'Bluetooth Protocol', value: 'Bluetooth 5.4 + LDAC / aptX Lossless' }
    ],
    highlights: [
      '45mm Custom Beryllium Acoustic Drivers',
      'Adaptive Hybrid Active Noise Cancelation (-42dB)',
      'Ultra-Low Latency Spatial Audio Mode (28ms)',
      'Memory-Foam Breathable Lambskin Ear Cushions'
    ]
  },
  {
    title: 'AuraSound Studio True Wireless Earbuds',
    slug: 'aurasound-studio-buds',
    shortDescription: 'Audiophile dual-driver in-ear monitors with adaptive ANC and wireless charging case.',
    description: 'Ultra-compact earbuds delivering reference acoustics on the move. Equipped with dual balanced armature drivers, 6-microphone beamforming for wind-resistant calls, and IPX5 water resistance.',
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 189.00,
    compareAtPrice: 219.00,
    baseStock: 30,
    baseSku: 'AURA-BUD-BASE',
    badge: 'new',
    featured: true,
    tags: ['audio', 'earbuds', 'wireless', 'anc', 'compact'],
    images: [
      { url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Studio Wireless Earbuds Black', isPrimary: true, order: 1 },
      { url: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Studio Earbuds Case Open', isPrimary: false, order: 2 }
    ],
    variants: [
      {
        sku: 'AURA-BUD-BLK',
        name: 'Stealth Matte Black',
        price: 189.00,
        compareAtPrice: 219.00,
        stock: 18,
        attributes: { color: 'Matte Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80', alt: 'Black Earbuds' }]
      },
      {
        sku: 'AURA-BUD-WHT',
        name: 'Glacier Pure White',
        price: 189.00,
        compareAtPrice: 219.00,
        stock: 12,
        attributes: { color: 'Pure White' },
        images: [{ url: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?auto=format&fit=crop&w=800&q=80', alt: 'White Earbuds' }]
      }
    ],
    specifications: [
      { group: 'Acoustics', key: 'Driver Type', value: 'Dual Balanced Armature + 10mm Dynamic Woofer' },
      { group: 'Battery', key: 'Battery Life', value: '8h buds / 32h with Qi wireless case' },
      { group: 'Protection', key: 'Water Rating', value: 'IPX5 Sweat & Water Resistant' }
    ],
    highlights: ['Adaptive Hybrid ANC', 'Lossless aptX Codec', 'Multipoint Bluetooth 5.4']
  },
  {
    title: 'AuraAudio SoundMaster 32-Bit Hi-Fi DAC',
    slug: 'soundcore-dac-master',
    shortDescription: 'Dual ESS Sabre ES9038PRO reference desktop digital-to-analog converter and headphone amplifier.',
    description: 'Designed for audiophile headphone listening and studio playback. Offers 32-bit/768kHz DSD512 decoding, THD+N of 0.00008%, balanced XLR outputs, and an OLED volume VU display.',
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 449.00,
    compareAtPrice: 499.00,
    baseStock: 20,
    baseSku: 'AURA-DAC-BASE',
    badge: 'featured',
    featured: false,
    tags: ['audio', 'dac', 'amplifier', 'audiophile', 'hifi'],
    images: [
      { url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'AuraAudio SoundMaster DAC Silver', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-DAC-SLV',
        name: 'Brushed Aluminum Silver',
        price: 449.00,
        compareAtPrice: 499.00,
        stock: 12,
        attributes: { finish: 'Brushed Silver' },
        images: [{ url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'Silver DAC' }]
      },
      {
        sku: 'AURA-DAC-BLK',
        name: 'Anodized Dark Gray',
        price: 449.00,
        compareAtPrice: 499.00,
        stock: 8,
        attributes: { finish: 'Dark Gray' },
        images: [{ url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'Dark Gray DAC' }]
      }
    ],
    specifications: [
      { group: 'Hardware', key: 'DAC Chip', value: 'Dual ESS Sabre ES9038PRO' },
      { group: 'Audio Specs', key: 'Max Sampling', value: '32-Bit / 768kHz PCM & Native DSD512' },
      { group: 'Outputs', key: 'Output Jacks', value: '4.4mm Balanced, 6.35mm Single-Ended, Dual XLR' }
    ],
    highlights: ['Reference Grade Sound', 'Pure Class-A Output Stage', 'OLED Real-Time Metering']
  },
  {
    title: 'AuraBeam 360 Spatial Bluetooth Speaker',
    slug: 'aurabeam-sound-portable',
    shortDescription: 'Cylindrical acoustic mesh speaker with 360-degree omnidirectional sound and 24h battery.',
    description: 'Delivers room-filling acoustic balance indoors and rugged weather resistance outdoors. Features 60W continuous power, dual passive radiators, and party chaining up to 100 units.',
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 159.00,
    compareAtPrice: 189.00,
    baseStock: 25,
    baseSku: 'AURA-SPK-BASE',
    badge: 'sale',
    featured: false,
    tags: ['audio', 'speaker', 'bluetooth', 'portable', 'outdoor'],
    images: [
      { url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', alt: 'AuraBeam 360 Speaker Slate Gray', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-SPK-GRY',
        name: 'Slate Fabric Gray',
        price: 159.00,
        compareAtPrice: 189.00,
        stock: 15,
        attributes: { color: 'Slate Gray' },
        images: [{ url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', alt: 'Gray Speaker' }]
      },
      {
        sku: 'AURA-SPK-MNT',
        name: 'Nordic Midnight Black',
        price: 159.00,
        compareAtPrice: 189.00,
        stock: 10,
        attributes: { color: 'Midnight Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', alt: 'Black Speaker' }]
      }
    ],
    specifications: [
      { group: 'Power', key: 'Output Power', value: '60W Peak Omnidirectional' },
      { group: 'Durability', key: 'Ingress Protection', value: 'IP67 Waterproof & Dustproof' },
      { group: 'Battery', key: 'Runtime', value: 'Up to 24 Hours on single charge' }
    ],
    highlights: ['360-Degree Acoustic Dispersal', 'IP67 Float-Safe Durability', 'USB-C Fast Charging Powerbank']
  },
  {
    title: 'AuraStudio 2-Channel USB-C Audio Interface',
    slug: 'aurastudio-xlr-interface',
    shortDescription: 'Ultra-clean microphone preamps with 120dB dynamic range and zero-latency hardware monitoring.',
    description: 'Engineered for streamers, vocalists, and podcasters. Features ultra-low noise microphone preamps (-129dBu EIN), dedicated 48V phantom power, optical and MIDI I/O.',
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 229.00,
    compareAtPrice: 269.00,
    baseStock: 18,
    baseSku: 'AURA-XLR-BASE',
    badge: 'new',
    featured: false,
    tags: ['audio', 'interface', 'xlr', 'studio', 'podcast'],
    images: [
      { url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80', alt: 'AuraStudio Audio Interface', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-XLR-PRO',
        name: 'Studio Pro 2-Channel',
        price: 229.00,
        compareAtPrice: 269.00,
        stock: 18,
        attributes: { channels: '2 XLR/TRS Combo' },
        images: [{ url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80', alt: 'Audio Interface' }]
      }
    ],
    specifications: [
      { group: 'Preamps', key: 'EIN Noise', value: '-129 dBu A-weighted' },
      { group: 'Resolution', key: 'Bit Depth', value: '24-Bit / 192kHz' },
      { group: 'Interface', key: 'Host Connection', value: 'USB-C 3.2 Gen 2' }
    ],
    highlights: ['Ultra-Low Distortion Preamps', 'Direct Zero-Latency Monitoring', 'Loopback Channel for Streaming']
  },
  {
    title: 'AuraSound Reference 5 Active Studio Monitors',
    slug: 'soundmaster-reference-monitors',
    shortDescription: 'Pair of precision 5-inch bi-amplified nearfield studio monitors with woven aramid fiber woofers.',
    description: 'Designed for critical mixing, mastering, and video production. Features Class-D bi-amplification (100W total per speaker), acoustic boundary EQ switches, and balanced XLR/TRS inputs.',
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 399.00,
    compareAtPrice: 449.00,
    baseStock: 15,
    baseSku: 'AURA-MON-BASE',
    badge: 'bestseller',
    featured: false,
    tags: ['audio', 'monitors', 'speakers', 'studio', 'mixing'],
    images: [
      { url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'Studio Monitors Pair', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-MON-BLK',
        name: 'Matte Studio Black (Pair)',
        price: 399.00,
        compareAtPrice: 449.00,
        stock: 10,
        attributes: { color: 'Matte Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'Black Studio Monitors' }]
      },
      {
        sku: 'AURA-MON-WHT',
        name: 'Arctic Clean White (Pair)',
        price: 419.00,
        compareAtPrice: 469.00,
        stock: 5,
        attributes: { color: 'Arctic White' },
        images: [{ url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'White Studio Monitors' }]
      }
    ],
    specifications: [
      { group: 'Amplifier', key: 'Total Power', value: '100W RMS per speaker (Class D)' },
      { group: 'Frequency', key: 'Response', value: '43Hz - 38,000Hz' },
      { group: 'Dimensions', key: 'Woofer Size', value: '5.25" Custom Woven Aramid' }
    ],
    highlights: ['Flat Acoustic Calibration', 'Waveguide High-Frequency Tweeter', 'Room Correction DSP']
  },

  // ==========================================
  // CATEGORY 2: Computing & Laptops (6 Products)
  // ==========================================
  {
    title: 'NovaBook Pro 16 Workstation',
    slug: 'novabook-pro-16',
    shortDescription: 'Liquid Retina XDR display, 16-Core Silicon processor, and 22-hour battery life for heavy compiling.',
    description: 'The definitive mobile workstation for senior developers, machine learning practitioners, and creative professionals. Built with precision CNC milled magnesium chassis, dual-fan vapor chamber cooling, and comprehensive Thunderbolt 5 I/O.',
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    brand: { name: 'NovaTech', slug: 'novatech' },
    basePrice: 2199.00,
    compareAtPrice: 2399.00,
    baseStock: 20,
    baseSku: 'NOVA-16-BASE',
    badge: 'bestseller',
    featured: true,
    tags: ['laptop', 'computing', 'developer', 'workstation', 'silicon'],
    images: [
      { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'NovaBook Pro 16 Space Grey Workstation', isPrimary: true, order: 1 },
      { url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80', alt: 'NovaBook Pro 16 Silver Open Display', isPrimary: false, order: 2 },
      { url: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80', alt: 'NovaBook Pro 16 Precision Aluminum Profile', isPrimary: false, order: 3 }
    ],
    variants: [
      {
        sku: 'NOVA-16-16-512',
        name: '16GB RAM / 512GB PCIe 4.0 SSD',
        price: 2199.00,
        compareAtPrice: 2399.00,
        stock: 12,
        attributes: { ram: '16GB Unified', storage: '512GB NVMe', color: 'Space Grey' },
        images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'Space Grey Edition' }]
      },
      {
        sku: 'NOVA-16-32-1TB',
        name: '32GB RAM / 1TB PCIe 4.0 SSD',
        price: 2499.00,
        compareAtPrice: 2699.00,
        stock: 8,
        attributes: { ram: '32GB Unified', storage: '1TB NVMe', color: 'Silver' },
        images: [{ url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80', alt: 'Silver Edition' }]
      }
    ],
    specifications: [
      { group: 'Compute', key: 'CPU Architecture', value: '16-Core NovaSilicon Extreme (12P + 4E)' },
      { group: 'Display', key: 'Panel Type', value: '16.2" Mini-LED Liquid Retina XDR (120Hz ProMotion)' },
      { group: 'Thermal', key: 'Cooling Design', value: 'Dual Liquid Vapor Chamber Cooling' }
    ],
    highlights: ['16-Core High-Throughput Processor', '1600 Nits Peak HDR Display', '22-Hour All-Day Battery Efficiency']
  },
  {
    title: 'NovaBook Air 14 Ultralight Silicon Laptop',
    slug: 'novabook-air-14',
    shortDescription: 'Featherweight 1.1kg fanless laptop with 10-core silicon, 18h battery, and 2.8K OLED screen.',
    description: 'Designed for mobile professionals and executives who demand silence and portability. Zero fan noise, razor-thin 11mm unibody profile, and instantaneous instant-wake performance.',
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    brand: { name: 'NovaTech', slug: 'novatech' },
    basePrice: 1299.00,
    compareAtPrice: 1449.00,
    baseStock: 25,
    baseSku: 'NOVA-14-BASE',
    badge: 'new',
    featured: true,
    tags: ['laptop', 'ultrabook', 'fanless', 'portable', 'oled'],
    images: [
      { url: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80', alt: 'NovaBook Air 14 Slim Profile', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'NOVA-14-SLV',
        name: 'Starlight Platinum Silver',
        price: 1299.00,
        compareAtPrice: 1449.00,
        stock: 15,
        attributes: { color: 'Platinum Silver', ram: '16GB' },
        images: [{ url: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80', alt: 'Silver Laptop' }]
      },
      {
        sku: 'NOVA-14-MID',
        name: 'Midnight Matte Navy',
        price: 1349.00,
        compareAtPrice: 1499.00,
        stock: 10,
        attributes: { color: 'Midnight Navy', ram: '16GB' },
        images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'Navy Laptop' }]
      }
    ],
    specifications: [
      { group: 'Weight', key: 'Chassis Weight', value: '1.14 kg (2.5 lbs)' },
      { group: 'Screen', key: 'Display Resolution', value: '14.1" 2.8K OLED 500 nits' },
      { group: 'Battery', key: 'Runtime', value: '18 Hours video playback' }
    ],
    highlights: ['Fanless 0dB Silent Operation', '11mm Milled Magnesium Body', 'Thunderbolt 4 Fast Charging']
  },
  {
    title: 'NovaStation X Compact Creator Desktop',
    slug: 'novastation-x-compact',
    shortDescription: 'Modular 24-core workstation desktop in a compact 8-liter CNC anodized aluminum chassis.',
    description: 'Engineered for 3D animation, neural network training, and 8K video timelines. Features up to 128GB unified memory support, 3x PCIe 5.0 M.2 slots, and custom copper heat-pipe thermals.',
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    brand: { name: 'NovaTech', slug: 'novatech' },
    basePrice: 1499.00,
    compareAtPrice: 1699.00,
    baseStock: 18,
    baseSku: 'NOVA-STN-BASE',
    badge: 'featured',
    featured: false,
    tags: ['desktop', 'workstation', 'compact', 'creator', 'pc'],
    images: [
      { url: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=800&q=80', alt: 'NovaStation X Compact Tower', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'NOVA-STN-32G',
        name: '32GB RAM / 1TB SSD',
        price: 1499.00,
        compareAtPrice: 1699.00,
        stock: 10,
        attributes: { ram: '32GB', storage: '1TB' },
        images: [{ url: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=800&q=80', alt: '32GB Workstation' }]
      },
      {
        sku: 'NOVA-STN-64G',
        name: '64GB RAM / 2TB SSD',
        price: 1899.00,
        compareAtPrice: 2099.00,
        stock: 8,
        attributes: { ram: '64GB', storage: '2TB' },
        images: [{ url: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=800&q=80', alt: '64GB Workstation' }]
      }
    ],
    specifications: [
      { group: 'Processor', key: 'Cores', value: '24-Core NovaSilicon Max (16P + 8E)' },
      { group: 'GPU', key: 'Graphics Engine', value: '38-Core Neural Graphics Accelerator' },
      { group: 'Enclosure', key: 'Volume', value: '8.2 Liters CNC Anodized Aluminum' }
    ],
    highlights: ['24-Core Compute Muscle', '10 Gigabit Ethernet + Wi-Fi 7', 'Triple 8K Display Output Support']
  },
  {
    title: 'NovaTab 13 Pro OLED 2-in-1 Tablet',
    slug: 'novatab-13-oled',
    shortDescription: 'Ultra-responsive 120Hz tandem OLED touchscreen with magnetic stylus and cantilever keyboard.',
    description: 'Seamlessly transitions between a digital drawing canvas and a complete desktop computing environment. Features pressure-sensitive pen input, 4-speaker spatial array, and all-day battery.',
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    brand: { name: 'NovaTech', slug: 'novatech' },
    basePrice: 899.00,
    compareAtPrice: 999.00,
    baseStock: 20,
    baseSku: 'NOVA-TAB-BASE',
    badge: 'sale',
    featured: false,
    tags: ['tablet', 'touchscreen', 'oled', 'stylus', 'portable'],
    images: [
      { url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', alt: 'NovaTab 13 Pro Display', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'NOVA-TAB-256',
        name: '256GB Storage / Wi-Fi',
        price: 899.00,
        compareAtPrice: 999.00,
        stock: 12,
        attributes: { storage: '256GB' },
        images: [{ url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', alt: '256GB Tablet' }]
      },
      {
        sku: 'NOVA-TAB-512',
        name: '512GB Storage / 5G Cellular',
        price: 1099.00,
        compareAtPrice: 1199.00,
        stock: 8,
        attributes: { storage: '512GB 5G' },
        images: [{ url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', alt: '512GB 5G Tablet' }]
      }
    ],
    specifications: [
      { group: 'Display', key: 'Panel', value: '13.0" Tandem OLED 2880x1920 (120Hz)' },
      { group: 'Pen Latency', key: 'Response', value: '2.8ms Ultra-Low Latency' },
      { group: 'Weight', key: 'Body', value: '580g (1.28 lbs)' }
    ],
    highlights: ['Tandem OLED HDR Display', 'Precision Haptic Stylus Support', 'Detachable Cantilever Keyboard']
  },
  {
    title: 'NovaDesk Ultra Compact Silicon Mini PC',
    slug: 'novadesk-mini-pc',
    shortDescription: 'Pocket-sized powerhouse with 8-core CPU, 4K triple-monitor support, and whisper-quiet cooling.',
    description: 'The ideal desktop for home office productivity and developer workstations. Measures just 12cm x 12cm while consuming less than 35W under full load.',
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    brand: { name: 'NovaTech', slug: 'novatech' },
    basePrice: 699.00,
    compareAtPrice: 799.00,
    baseStock: 22,
    baseSku: 'NOVA-MINI-BASE',
    badge: 'bestseller',
    featured: false,
    tags: ['minipc', 'desktop', 'compact', 'office', 'silent'],
    images: [
      { url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=800&q=80', alt: 'Mini PC on clean desk', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'NOVA-MINI-16',
        name: '16GB RAM / 512GB SSD',
        price: 699.00,
        compareAtPrice: 799.00,
        stock: 14,
        attributes: { ram: '16GB' },
        images: [{ url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=800&q=80', alt: '16GB Mini PC' }]
      },
      {
        sku: 'NOVA-MINI-32',
        name: '32GB RAM / 1TB SSD',
        price: 849.00,
        compareAtPrice: 949.00,
        stock: 8,
        attributes: { ram: '32GB' },
        images: [{ url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=800&q=80', alt: '32GB Mini PC' }]
      }
    ],
    specifications: [
      { group: 'Form Factor', key: 'Dimensions', value: '120 x 120 x 38 mm' },
      { group: 'Power', key: 'Consumption', value: '8W Idle / 35W Full Load' },
      { group: 'Ports', key: 'Connectivity', value: '2x Thunderbolt 4, 2x HDMI 2.1, 2.5GbE' }
    ],
    highlights: ['Microscopic Desk Footprint', 'Silent Under Daily Workloads', 'Multi-Display 4K 144Hz Output']
  },
  {
    title: 'NovaBook Studio 15 RTX AI Workstation',
    slug: 'novabook-studio-15',
    shortDescription: 'Dedicated ray tracing GPU and 14-core processor for machine learning, render pipelines, and gaming.',
    description: 'Packed with dedicated NVIDIA GeForce RTX 4080 mobile graphics, 64GB DDR5 memory, and high-frequency vapor chamber cooling for sustained computational benchmarks.',
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    brand: { name: 'NovaTech', slug: 'novatech' },
    basePrice: 2699.00,
    compareAtPrice: 2999.00,
    baseStock: 12,
    baseSku: 'NOVA-STU-BASE',
    badge: 'featured',
    featured: false,
    tags: ['laptop', 'rtx', 'gpu', 'workstation', 'gaming'],
    images: [
      { url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80', alt: 'RTX Laptop on desk', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'NOVA-STU-4080',
        name: 'RTX 4080 / 32GB RAM / 1TB SSD',
        price: 2699.00,
        compareAtPrice: 2999.00,
        stock: 7,
        attributes: { gpu: 'RTX 4080 12GB' },
        images: [{ url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80', alt: 'RTX 4080 Laptop' }]
      },
      {
        sku: 'NOVA-STU-4090',
        name: 'RTX 4090 / 64GB RAM / 2TB SSD',
        price: 3299.00,
        compareAtPrice: 3599.00,
        stock: 5,
        attributes: { gpu: 'RTX 4090 16GB' },
        images: [{ url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80', alt: 'RTX 4090 Laptop' }]
      }
    ],
    specifications: [
      { group: 'Graphics', key: 'GPU', value: 'NVIDIA GeForce RTX 4080/4090 Laptop GPU (175W TGP)' },
      { group: 'Display', key: 'Resolution', value: '15.6" 4K QLED 165Hz (100% DCI-P3)' },
      { group: 'Memory', key: 'RAM', value: 'Up to 64GB DDR5-5600MHz' }
    ],
    highlights: ['Hardware Ray Tracing & Tensor Cores', '175W Maximum GPU Power Budget', 'Per-Key RGB Mechanical Keyboard']
  },

  // ==========================================
  // CATEGORY 3: Wearable Tech (6 Products)
  // ==========================================
  {
    title: 'AuraPulse Smart Watch Ultra',
    slug: 'aurapulse-smart-watch-ultra',
    shortDescription: 'Aerospace Grade Titanium casing with sapphire glass, 100m water resistance, and ECG biometric sensor.',
    description: 'Precision health monitoring and extreme sports endurance. Equipped with dual-frequency GPS, blood oxygen (SpO2) tracking, continuous heart rate variability, and up to 7 days battery.',
    category: { name: 'Wearable Tech', slug: 'wearables' },
    brand: { name: 'ChronoCraft', slug: 'chronocraft' },
    basePrice: 399.00,
    compareAtPrice: 449.00,
    baseStock: 30,
    baseSku: 'PULSE-WCH-BASE',
    badge: 'featured',
    featured: true,
    tags: ['wearables', 'smartwatch', 'biometrics', 'titanium', 'fitness'],
    images: [
      { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80', alt: 'AuraPulse Smart Watch Ultra Titanium Body', isPrimary: true, order: 1 },
      { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', alt: 'AuraPulse Clean White Silicone Strap', isPrimary: false, order: 2 }
    ],
    variants: [
      {
        sku: 'PULSE-WCH-RAW',
        name: 'Natural Titanium / Alpine Loop',
        price: 399.00,
        compareAtPrice: 449.00,
        stock: 18,
        attributes: { finish: 'Natural Titanium', strap: 'Alpine Loop' },
        images: [{ url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80', alt: 'Natural Titanium' }]
      },
      {
        sku: 'PULSE-WCH-BLK',
        name: 'DLC Midnight Black / Sport Band',
        price: 429.00,
        compareAtPrice: 479.00,
        stock: 12,
        attributes: { finish: 'Midnight Black', strap: 'Sport Band' },
        images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', alt: 'Midnight Edition' }]
      }
    ],
    specifications: [
      { group: 'Materials', key: 'Chassis', value: 'Grade 5 Aerospace Titanium + Sapphire Crystal Glass' },
      { group: 'Water Rating', key: 'Depth', value: '100m Water Resistance (EN13319 Dive Certified)' },
      { group: 'Sensors', key: 'Biometrics', value: 'Continuous ECG, SpO2, Skin Temperature, Optical Heart Sensor' }
    ],
    highlights: ['Grade 5 Titanium Construction', '100-Meter Extreme Dive Rating', 'Dual-Frequency L1/L5 Precision GPS']
  },
  {
    title: 'AuraRing Horizon Titanium Sleep & Health Ring',
    slug: 'auraring-health-tracker',
    shortDescription: 'Lightweight biocompatible titanium ring tracking sleep stages, recovery index, and skin temperature.',
    description: 'Discreet and comfortable 24/7 wellness telemetry without screen distractions. Gathers infrared photoplethysmography (PPG) readings directly from arterial pulse in your finger.',
    category: { name: 'Wearable Tech', slug: 'wearables' },
    brand: { name: 'ChronoCraft', slug: 'chronocraft' },
    basePrice: 299.00,
    compareAtPrice: 349.00,
    baseStock: 25,
    baseSku: 'AURA-RNG-BASE',
    badge: 'new',
    featured: true,
    tags: ['wearables', 'ring', 'sleep', 'recovery', 'health'],
    images: [
      { url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80', alt: 'AuraRing Smart Ring on Wood', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-RNG-TIT',
        name: 'Brushed Silver Titanium',
        price: 299.00,
        compareAtPrice: 349.00,
        stock: 10,
        attributes: { finish: 'Silver Titanium' },
        images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80', alt: 'Silver Ring' }]
      },
      {
        sku: 'AURA-RNG-BLK',
        name: 'Stealth Matte Black',
        price: 319.00,
        compareAtPrice: 369.00,
        stock: 15,
        attributes: { finish: 'Matte Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80', alt: 'Black Ring' }]
      }
    ],
    specifications: [
      { group: 'Weight', key: 'Ring Weight', value: '4 to 6 grams' },
      { group: 'Battery', key: 'Duration', value: '7 Days on a 45-minute charge' },
      { group: 'Sensors', key: 'PPG Array', value: 'Infrared & Red PPG, Body Temp, 3D Accelerometer' }
    ],
    highlights: ['Screenless 24/7 Biometric Monitoring', 'Medical-Grade Sleep Staging', 'Waterproof up to 100m (Swim Safe)']
  },
  {
    title: 'AuraBand Active Slim Fitness & ECG Tracker',
    slug: 'auraband-active-tracker',
    shortDescription: 'Ultra-slim 18g fitness band with AMOLED touchscreen, 14-day battery, and 120 sports modes.',
    description: 'The essential daily fitness companion. Features continuous heart rate tracking, auto workout recognition, guided breathing, and sleep score analytics.',
    category: { name: 'Wearable Tech', slug: 'wearables' },
    brand: { name: 'ChronoCraft', slug: 'chronocraft' },
    basePrice: 129.00,
    compareAtPrice: 149.00,
    baseStock: 35,
    baseSku: 'AURA-BND-BASE',
    badge: 'bestseller',
    featured: false,
    tags: ['wearables', 'band', 'fitness', 'ecg', 'slim'],
    images: [
      { url: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=800&q=80', alt: 'Fitness Band on Wrist', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-BND-BLK',
        name: 'Obsidian Black Strap',
        price: 129.00,
        compareAtPrice: 149.00,
        stock: 20,
        attributes: { color: 'Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=800&q=80', alt: 'Black Band' }]
      },
      {
        sku: 'AURA-BND-BLU',
        name: 'Ocean Cobalt Strap',
        price: 129.00,
        compareAtPrice: 149.00,
        stock: 15,
        attributes: { color: 'Cobalt Blue' },
        images: [{ url: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=800&q=80', alt: 'Blue Band' }]
      }
    ],
    specifications: [
      { group: 'Screen', key: 'Display', value: '1.47" Curved AMOLED 450 nits' },
      { group: 'Battery', key: 'Life', value: '14 Days standard use' },
      { group: 'Weight', key: 'Weight', value: '18g without strap' }
    ],
    highlights: ['14-Day Extended Battery', '120+ Workout & Sport Profiles', 'Continuous SpO2 & Stress Tracking']
  },
  {
    title: 'AuraPulse Sport GPS Endurance Smartwatch',
    slug: 'aurapulse-sport-gps',
    shortDescription: 'Multi-sport outdoor navigation watch with topographical offline maps and solar sapphire lens.',
    description: 'Engineered for trail runners, mountaineers, and triathletes. Features solar charging harvest glass, dual-band GNSS satellite positioning, and barometric altimeter.',
    category: { name: 'Wearable Tech', slug: 'wearables' },
    brand: { name: 'ChronoCraft', slug: 'chronocraft' },
    basePrice: 349.00,
    compareAtPrice: 399.00,
    baseStock: 20,
    baseSku: 'AURA-SPT-BASE',
    badge: 'sale',
    featured: false,
    tags: ['wearables', 'sports', 'gps', 'solar', 'outdoor'],
    images: [
      { url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', alt: 'Sports Smartwatch on stone', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-SPT-ORG',
        name: 'Ember Orange Tactical',
        price: 349.00,
        compareAtPrice: 399.00,
        stock: 12,
        attributes: { color: 'Ember Orange' },
        images: [{ url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', alt: 'Orange Sports Watch' }]
      },
      {
        sku: 'AURA-SPT-BLK',
        name: 'Stealth Blackout',
        price: 349.00,
        compareAtPrice: 399.00,
        stock: 8,
        attributes: { color: 'Blackout' },
        images: [{ url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', alt: 'Black Sports Watch' }]
      }
    ],
    specifications: [
      { group: 'Navigation', key: 'GPS', value: 'Multi-Band GNSS (GPS, GLONASS, Galileo, BeiDou)' },
      { group: 'Battery', key: 'Solar Battery', value: 'Up to 28 Days with solar harvest' },
      { group: 'Durability', key: 'Standard', value: 'MIL-STD-810H Thermal & Shock Proof' }
    ],
    highlights: ['Solar Power Harvesting Glass', 'Topographical Offline Map Storage', 'VO2 Max & Training Readiness Index']
  },
  {
    title: 'ChronoCraft Titanium Elite Chronograph Smartwatch',
    slug: 'aurapulse-titanium-elite',
    shortDescription: 'Luxury Swiss-inspired smart chronograph with ceramic bezel and integrated titanium bracelet.',
    description: 'Harmonizes classical haute horlogerie design with advanced biometric computing. Sapphire glass, ceramic tachymeter bezel, NFC contactless payments, and custom mechanical watch faces.',
    category: { name: 'Wearable Tech', slug: 'wearables' },
    brand: { name: 'ChronoCraft', slug: 'chronocraft' },
    basePrice: 599.00,
    compareAtPrice: 699.00,
    baseStock: 15,
    baseSku: 'CHRONO-TIT-BASE',
    badge: 'featured',
    featured: false,
    tags: ['wearables', 'luxury', 'titanium', 'chronograph', 'horology'],
    images: [
      { url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80', alt: 'Luxury Chronograph Smartwatch', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'CHRONO-TIT-LNK',
        name: 'Full Titanium Linked Bracelet',
        price: 599.00,
        compareAtPrice: 699.00,
        stock: 15,
        attributes: { strap: 'Titanium Link' },
        images: [{ url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80', alt: 'Titanium Bracelet Watch' }]
      }
    ],
    specifications: [
      { group: 'Horology', key: 'Bezel', value: 'Zirconia Ceramic Tachymeter Bezel' },
      { group: 'Bracelet', key: 'Material', value: 'Solid Link Grade 5 Titanium with Butterfly Clasp' },
      { group: 'Display', key: 'Resolution', value: '1.43" 466x466 AMOLED 1000 nits' }
    ],
    highlights: ['Luxury Ceramic & Titanium Construction', 'NFC Contactless Pay', 'Custom Mechanical Chrono Complications']
  },
  {
    title: 'AuraGlow Directional Audio Smart Glasses',
    slug: 'auraglow-smart-eyewear',
    shortDescription: 'Modern acetate frames with open-ear spatial audio, dual beamforming mics, and blue light filtering.',
    description: 'Listen to calls, music, and voice assistants without blocking your ear canals. Built with Zeiss blue light protective lenses and touch controls on the frame temples.',
    category: { name: 'Wearable Tech', slug: 'wearables' },
    brand: { name: 'ChronoCraft', slug: 'chronocraft' },
    basePrice: 249.00,
    compareAtPrice: 289.00,
    baseStock: 18,
    baseSku: 'AURA-GLW-BASE',
    badge: 'new',
    featured: false,
    tags: ['wearables', 'glasses', 'audio', 'eyewear', 'smart'],
    images: [
      { url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80', alt: 'Smart Eyewear Frames', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-GLW-BLK',
        name: 'Classic Black Acetate',
        price: 249.00,
        compareAtPrice: 289.00,
        stock: 10,
        attributes: { color: 'Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80', alt: 'Black Eyewear' }]
      },
      {
        sku: 'AURA-GLW-TOR',
        name: 'Vintage Tortoise Shell',
        price: 269.00,
        compareAtPrice: 309.00,
        stock: 8,
        attributes: { color: 'Tortoise Shell' },
        images: [{ url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80', alt: 'Tortoise Eyewear' }]
      }
    ],
    specifications: [
      { group: 'Audio', key: 'Speaker System', value: 'Open-Ear Directional Micro-Speakers' },
      { group: 'Lens', key: 'Optics', value: 'Zeiss Blue Light Blocking / UV400' },
      { group: 'Battery', key: 'Playtime', value: '6 Hours continuous listening' }
    ],
    highlights: ['Open-Ear Directional Acoustics', 'Zeiss Blue Light Protection', 'Capacitive Tap & Swipe Controls']
  },

  // ==========================================
  // CATEGORY 4: Visual & Displays (6 Products)
  // ==========================================
  {
    title: 'Lumix UltraSharp 32" 4K Monitor',
    slug: 'lumix-ultrasharp-32-4k-monitor',
    shortDescription: 'Color-accurate 4K IPS Black panel with 98% DCI-P3, USB-C 90W power delivery, and built-in KVM switch.',
    description: 'The benchmark display for graphic designers, video editors, and UI/UX practitioners. Featuring factory Delta E < 1 calibration, anti-glare nano matte finish, and single-cable Thunderbolt 4 workstation connectivity.',
    category: { name: 'Visual & Displays', slug: 'visual-displays' },
    brand: { name: 'LumixPro', slug: 'lumixpro' },
    basePrice: 899.00,
    compareAtPrice: 999.00,
    baseStock: 15,
    baseSku: 'LUMIX-32-BASE',
    badge: 'featured',
    featured: true,
    tags: ['monitor', 'display', '4k', 'creator', 'colordelivery'],
    images: [
      { url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: 'Lumix UltraSharp 32 Monitor on Desk', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'LUMIX-32-STD',
        name: 'Standard Ergonomic Stand',
        price: 899.00,
        compareAtPrice: 999.00,
        stock: 9,
        attributes: { mount: 'Ergonomic Desktop Stand', color: 'Silver' },
        images: [{ url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: 'Standard Stand' }]
      },
      {
        sku: 'LUMIX-32-ARM',
        name: 'Counterbalance Heavy-Duty Studio Arm',
        price: 979.00,
        compareAtPrice: 1079.00,
        stock: 5,
        attributes: { mount: 'Heavy-Duty Counterbalance Arm', color: 'Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: 'Arm Mount' }]
      }
    ],
    specifications: [
      { group: 'Panel', key: 'Resolution & Size', value: '31.5" IPS Black 4K UHD (3840 x 2160 at 60Hz)' },
      { group: 'Color', key: 'Gamut Coverage', value: '98% DCI-P3, 100% sRGB (Delta E < 1.0)' },
      { group: 'I/O', key: 'Power Delivery', value: 'Thunderbolt 4 Hub with 90W Host Pass-Through' }
    ],
    highlights: ['Factory Calibrated IPS Black Technology', '90W USB-C Single-Cable Hub', 'Auto-Switching Dual Host KVM Switch']
  },
  {
    title: 'Lumix Horizon 49" Dual QHD Curved Ultrawide',
    slug: 'lumix-curve-49-ultrawide',
    shortDescription: 'Immersive 32:9 panoramic curved display equivalent to two 27" QHD screens side-by-side.',
    description: 'Maximize multi-window productivity and financial charting. Features 1000R curvature, 144Hz refresh rate, USB-C 100W PD, and Picture-by-Picture hardware split.',
    category: { name: 'Visual & Displays', slug: 'visual-displays' },
    brand: { name: 'LumixPro', slug: 'lumixpro' },
    basePrice: 1299.00,
    compareAtPrice: 1499.00,
    baseStock: 12,
    baseSku: 'LUMIX-49-BASE',
    badge: 'bestseller',
    featured: true,
    tags: ['monitor', 'ultrawide', 'curved', 'panoramic', 'productivity'],
    images: [
      { url: 'https://images.unsplash.com/photo-1585792180666-f7547c6a28c5?auto=format&fit=crop&w=800&q=80', alt: '49 inch ultrawide monitor setup', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'LUMIX-49-WID',
        name: '49" Dual QHD 144Hz',
        price: 1299.00,
        compareAtPrice: 1499.00,
        stock: 12,
        attributes: { size: '49-inch 32:9' },
        images: [{ url: 'https://images.unsplash.com/photo-1585792180666-f7547c6a28c5?auto=format&fit=crop&w=800&q=80', alt: 'Ultrawide 49' }]
      }
    ],
    specifications: [
      { group: 'Resolution', key: 'Pixels', value: '5120 x 1440 Dual QHD (32:9)' },
      { group: 'Curvature', key: 'Radius', value: '1000R Deep Curve' },
      { group: 'Refresh', key: 'Frequency', value: '144Hz AMD FreeSync Premium Pro' }
    ],
    highlights: ['Equivalent to Dual 27" Borderless Displays', '1000R Ergonomic Field-of-View Curvature', '100W USB-C Power & Integrated KVM']
  },
  {
    title: 'Lumix Studio Pro 27" 4K QD-OLED 240Hz Display',
    slug: 'lumix-studio-oled-27',
    shortDescription: 'Quantum Dot OLED display with infinite contrast, 0.03ms response time, and 240Hz refresh rate.',
    description: 'The pinnacle of visual fidelity for motion designers, colorists, and gamers. True 10-bit color depth, VESA DisplayHDR True Black 400, and graphene thermal pad for burn-in protection.',
    category: { name: 'Visual & Displays', slug: 'visual-displays' },
    brand: { name: 'LumixPro', slug: 'lumixpro' },
    basePrice: 999.00,
    compareAtPrice: 1149.00,
    baseStock: 16,
    baseSku: 'LUMIX-27-BASE',
    badge: 'new',
    featured: false,
    tags: ['monitor', 'oled', '240hz', 'hdr', 'qdoled'],
    images: [
      { url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80', alt: '27 inch OLED monitor', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'LUMIX-27-OLED',
        name: '27" 4K QD-OLED 240Hz',
        price: 999.00,
        compareAtPrice: 1149.00,
        stock: 16,
        attributes: { size: '27-inch' },
        images: [{ url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80', alt: 'OLED Display' }]
      }
    ],
    specifications: [
      { group: 'Panel', key: 'Technology', value: '3rd Gen Quantum Dot OLED' },
      { group: 'Speed', key: 'Response & Hz', value: '0.03ms GtG / 240Hz' },
      { group: 'Contrast', key: 'Ratio', value: '1,500,000:1 True Black' }
    ],
    highlights: ['Infinite Contrast True Black 400', '0.03ms Instantaneous Pixel Response', 'Custom Graphene Heatsink Cooling']
  },
  {
    title: 'Lumix Horizon 34" WQHD 165Hz Studio Curved Monitor',
    slug: 'lumix-horizon-34-curved',
    shortDescription: '21:9 ultrawide curved workspace with 3440 x 1440 resolution, 99% sRGB, and 165Hz smooth refresh.',
    description: 'Perfect balance of desktop workspace and gaming fluidity. Features 1500R curvature, built-in 5W stereo speakers, and USB hub connectivity.',
    category: { name: 'Visual & Displays', slug: 'visual-displays' },
    brand: { name: 'LumixPro', slug: 'lumixpro' },
    basePrice: 649.00,
    compareAtPrice: 749.00,
    baseStock: 20,
    baseSku: 'LUMIX-34-BASE',
    badge: 'sale',
    featured: false,
    tags: ['monitor', 'ultrawide', 'curved', '165hz', 'gaming'],
    images: [
      { url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80', alt: '34 inch curved monitor', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'LUMIX-34-CRV',
        name: '34" WQHD 165Hz Curved',
        price: 649.00,
        compareAtPrice: 749.00,
        stock: 20,
        attributes: { size: '34-inch' },
        images: [{ url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80', alt: '34 inch curved' }]
      }
    ],
    specifications: [
      { group: 'Panel', key: 'Resolution', value: '3440 x 1440 WQHD (21:9)' },
      { group: 'Curve', key: 'Radius', value: '1500R Gentle Curve' },
      { group: 'I/O', key: 'Ports', value: 'DisplayPort 1.4, 2x HDMI 2.1, USB-C' }
    ],
    highlights: ['21:9 Aspect Cinematic Canvas', '165Hz High Refresh Rate', 'Flicker-Free Eye Comfort Certified']
  },
  {
    title: 'Lumix Air 16" Portable 4K Touchscreen OLED Display',
    slug: 'lumix-portable-16-oled',
    shortDescription: 'Ultra-thin 650g mobile secondary monitor with 4K OLED panel and 10-point capacitive touch.',
    description: 'Transform any coffee shop or hotel room into a dual-monitor command center. Connects via a single USB-C cable for both video and power.',
    category: { name: 'Visual & Displays', slug: 'visual-displays' },
    brand: { name: 'LumixPro', slug: 'lumixpro' },
    basePrice: 449.00,
    compareAtPrice: 499.00,
    baseStock: 25,
    baseSku: 'LUMIX-16P-BASE',
    badge: 'new',
    featured: false,
    tags: ['monitor', 'portable', 'oled', 'touchscreen', 'travel'],
    images: [
      { url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', alt: 'Portable monitor', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'LUMIX-16P-TCH',
        name: '16" 4K OLED Touchscreen',
        price: 449.00,
        compareAtPrice: 499.00,
        stock: 25,
        attributes: { model: '4K Touch' },
        images: [{ url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', alt: 'Portable Display' }]
      }
    ],
    specifications: [
      { group: 'Thickness', key: 'Chassis Profile', value: '4.9mm Razor-Thin CNC Aluminum' },
      { group: 'Weight', key: 'Weight', value: '650 grams' },
      { group: 'Screen', key: 'Display', value: '15.6" 4K OLED 100% DCI-P3' }
    ],
    highlights: ['Single USB-C Cable Operation', '4K OLED 100% DCI-P3 Color', 'Magnetic Origami Stand Cover Included']
  },
  {
    title: 'Lumix ColorMaster 32" 8K HDR1400 Reference Monitor',
    slug: 'lumix-colormaster-32-hdr',
    shortDescription: 'Professional studio mastering display with 7680 x 4320 resolution and motorized colorimeter.',
    description: 'Engineered for colorists, VFX supervisors, and broadcast post-production facilities. Features self-calibrating motorized optical sensor and 1,400 nits sustained full-screen brightness.',
    category: { name: 'Visual & Displays', slug: 'visual-displays' },
    brand: { name: 'LumixPro', slug: 'lumixpro' },
    basePrice: 1999.00,
    compareAtPrice: 2299.00,
    baseStock: 10,
    baseSku: 'LUMIX-32R-BASE',
    badge: 'featured',
    featured: false,
    tags: ['monitor', '8k', 'reference', 'colorist', 'hdr'],
    images: [
      { url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: '8K Reference Monitor', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'LUMIX-32R-HOOD',
        name: '32" 8K with Magnetic Shading Hood',
        price: 1999.00,
        compareAtPrice: 2299.00,
        stock: 10,
        attributes: { bundle: 'Monitor + Shading Hood' },
        images: [{ url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: '8K Monitor with Hood' }]
      }
    ],
    specifications: [
      { group: 'Resolution', key: 'Pixel Count', value: '7680 x 4320 8K UHD (280 PPI)' },
      { group: 'Brightness', key: 'Peak HDR', value: '1,400 nits (VESA DisplayHDR 1400)' },
      { group: 'Calibration', key: 'Sensor', value: 'Built-in Motorized Optical Calibrator' }
    ],
    highlights: ['Native 8K Extreme Pixel Density', 'Motorized Self-Calibrating Optical Sensor', 'Magnetic Anti-Reflection Shading Hood']
  },

  // ==========================================
  // CATEGORY 5: Creator & Studio Gear (7 Products)
  // ==========================================
  {
    title: 'Apex Pro Mechanical Keyboard',
    slug: 'apex-pro-mechanical-keyboard',
    shortDescription: 'Hot-swappable tactile mechanical keyboard with CNC aluminum top plate and per-key RGB backlighting.',
    description: 'Constructed with double-gasket acoustic mounting, pre-lubricated mechanical linear switches, sound-dampening silicone foam, and PBT double-shot keycaps for satisfying typing ergonomics.',
    category: { name: 'Creator & Studio Gear', slug: 'creator-gear' },
    brand: { name: 'ApexKey', slug: 'apexkey' },
    basePrice: 199.00,
    compareAtPrice: 229.00,
    baseStock: 50,
    baseSku: 'APEX-KEY-BASE',
    badge: 'bestseller',
    featured: true,
    tags: ['keyboard', 'mechanical', 'custom', 'rgb', 'creator'],
    images: [
      { url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', alt: 'Apex Pro Mechanical Keyboard Overhead Studio View', isPrimary: true, order: 1 },
      { url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80', alt: 'Apex Pro RGB Illumination Detail', isPrimary: false, order: 2 }
    ],
    variants: [
      {
        sku: 'APEX-KEY-RED',
        name: 'Linear Red Silent Switches',
        price: 199.00,
        compareAtPrice: 229.00,
        stock: 25,
        attributes: { switches: 'Linear Silent Red', layout: '75% Compact' },
        images: [{ url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', alt: 'Linear Red Switches' }]
      },
      {
        sku: 'APEX-KEY-BRN',
        name: 'Tactile Brown Switches',
        price: 199.00,
        compareAtPrice: 229.00,
        stock: 25,
        attributes: { switches: 'Tactile Brown', layout: '75% Compact' },
        images: [{ url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80', alt: 'Tactile Brown Switches' }]
      }
    ],
    specifications: [
      { group: 'Mounting', key: 'Acoustic Structure', value: 'Double Gasket Mount with 4-layer Poron Foam' },
      { group: 'Switches', key: 'Type', value: 'Pre-lubed Factory Custom Switches (50M Keystroke Life)' },
      { group: 'Keycaps', key: 'Material', value: '1.5mm PBT Double-Shot OEM Profile' }
    ],
    highlights: ['Double Gasket Acoustic Mount', 'Hot-Swappable 5-Pin Switch Sockets', 'Multi-Device 2.4GHz & Bluetooth 5.3']
  },
  {
    title: 'AuraStudio Dynamic XLR Broadcast Microphone',
    slug: 'aurastudio-dynamic-xlr-microphone',
    shortDescription: 'Broadcast-grade cardioid dynamic microphone with integrated pop filter and electromagnetic shielding.',
    description: 'The industry choice for streamers, voiceover artists, and broadcasters. Delivers warm, rich vocal presence while rejecting ambient room echo and electromagnetic interference.',
    category: { name: 'Creator & Studio Gear', slug: 'creator-gear' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 249.00,
    compareAtPrice: 279.00,
    baseStock: 35,
    baseSku: 'AURA-MIC-BASE',
    badge: 'featured',
    featured: true,
    tags: ['microphone', 'xlr', 'studio', 'podcast', 'broadcast'],
    images: [
      { url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80', alt: 'AuraStudio Dynamic XLR Microphone on Boom Arm', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-MIC-SOLO',
        name: 'Microphone Standalone Unit',
        price: 249.00,
        compareAtPrice: 279.00,
        stock: 19,
        attributes: { bundle: 'Microphone Only', color: 'Matte Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80', alt: 'Microphone Unit' }]
      },
      {
        sku: 'AURA-MIC-PRO',
        name: 'Pro Broadcast Bundle (With Low-Profile Boom Arm & XLR Cable)',
        price: 329.00,
        compareAtPrice: 369.00,
        stock: 15,
        attributes: { bundle: 'Pro Bundle + Boom Arm', color: 'Matte Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80', alt: 'Microphone Bundle' }]
      }
    ],
    specifications: [
      { group: 'Transducer', key: 'Capsule Type', value: 'Large Diaphragm Dynamic Cardioid' },
      { group: 'Frequency', key: 'Acoustic Range', value: '50Hz - 20,000Hz (Vocal Presence Boost)' },
      { group: 'Shielding', key: 'Rejection', value: 'Internal Hum-bucking Coil & Air Suspension Shock Mount' }
    ],
    highlights: ['Broadcast-Grade Cardioid Dynamic Capsule', 'Internal Air Suspension Shock Isolator', 'Integrated Dual-Stage Acoustic Pop Filter']
  },
  {
    title: 'Apex Keypad 15-Key LCD Studio Macro Deck',
    slug: 'apex-deck-macro-controller',
    shortDescription: '15 customizable LCD keys to trigger stream scenes, audio cues, and IDE developer workflows.',
    description: 'Take instant physical control of your streaming apps, smart lighting, code builds, and video editing shortcuts. Features vibrant color LCD buttons with custom icons and multi-action triggers.',
    category: { name: 'Creator & Studio Gear', slug: 'creator-gear' },
    brand: { name: 'ApexKey', slug: 'apexkey' },
    basePrice: 149.00,
    compareAtPrice: 179.00,
    baseStock: 25,
    baseSku: 'APEX-DCK-BASE',
    badge: 'new',
    featured: true,
    tags: ['creator', 'streamdeck', 'macros', 'streaming', 'productivity'],
    images: [
      { url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80', alt: 'Studio Deck Controller', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'APEX-DCK-BLK',
        name: 'Matte Obsidian Black',
        price: 149.00,
        compareAtPrice: 179.00,
        stock: 15,
        attributes: { color: 'Matte Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80', alt: 'Black Macro Deck' }]
      },
      {
        sku: 'APEX-DCK-WHT',
        name: 'Arctic Clean White',
        price: 149.00,
        compareAtPrice: 179.00,
        stock: 10,
        attributes: { color: 'Arctic White' },
        images: [{ url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80', alt: 'White Macro Deck' }]
      }
    ],
    specifications: [
      { group: 'Keys', key: 'Button Array', value: '15 Customizable Color LCD Keys' },
      { group: 'Stand', key: 'Ergonomics', value: 'Magnetic Adjustable Desktop Stand (45°)' },
      { group: 'Interface', key: 'Connection', value: 'Detachable USB-C Braided Cable' }
    ],
    highlights: ['15 Dynamic Full-Color LCD Macro Keys', 'One-Touch Scene Switching & Automation', 'Seamless OBS, Premiere & VS Code Integrations']
  },
  {
    title: 'AuraVision 4K Pro HDR Studio Streaming Webcam',
    slug: 'auravision-4k-webcam',
    shortDescription: 'Large 1/1.8" Sony STARVIS sensor with f/1.7 aperture lens and AI subject autofocus.',
    description: 'Look crystal clear during executive calls, client demos, and live broadcasts. Features true 4K 60fps recording, hardware HDR, physical privacy shutter, and dual noise-canceling mics.',
    category: { name: 'Creator & Studio Gear', slug: 'creator-gear' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 179.00,
    compareAtPrice: 209.00,
    baseStock: 20,
    baseSku: 'AURA-CAM-BASE',
    badge: 'sale',
    featured: false,
    tags: ['webcam', '4k', 'creator', 'streaming', 'camera'],
    images: [
      { url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', alt: 'Webcam on monitor', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-CAM-BLK',
        name: '4K Pro Black Edition',
        price: 179.00,
        compareAtPrice: 209.00,
        stock: 20,
        attributes: { color: 'Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', alt: 'Black Webcam' }]
      }
    ],
    specifications: [
      { group: 'Sensor', key: 'Image Sensor', value: '1/1.8" Sony STARVIS 2 CMOS' },
      { group: 'Video', key: 'Resolution & FPS', value: '4K at 60fps / 1080p at 60fps HDR' },
      { group: 'Lens', key: 'Field of View', value: '90° / 78° / 65° Adjustable FOV (f/1.7)' }
    ],
    highlights: ['Sony STARVIS 2 4K 60FPS Sensor', 'Fast AI Phase-Detection Autofocus', 'Physical Magnetic Security Shutter']
  },
  {
    title: 'AuraBeam Keylight Duo Edge-Lit Studio Lighting Kit',
    slug: 'aurabeam-keylight-duo',
    shortDescription: 'Pair of edge-lit 2800-lumen LED studio light panels with desk clamp arms and app control.',
    description: 'Even, glare-free, soft lighting engineered for content creators. Features adjustable color temperature from 2900K to 7000K, CRI 95+ color fidelity, and silent fanless cooling.',
    category: { name: 'Creator & Studio Gear', slug: 'creator-gear' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 199.00,
    compareAtPrice: 239.00,
    baseStock: 18,
    baseSku: 'AURA-LGT-BASE',
    badge: 'bestseller',
    featured: false,
    tags: ['lighting', 'studio', 'keylight', 'creator', 'desk'],
    images: [
      { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'Studio Lighting Setup', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-LGT-DUO',
        name: 'Keylight Duo (Set of 2 Panels + Clamp Arms)',
        price: 199.00,
        compareAtPrice: 239.00,
        stock: 18,
        attributes: { quantity: 'Pair (2 Panels)' },
        images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'Duo Studio Lights' }]
      }
    ],
    specifications: [
      { group: 'Brightness', key: 'Lumens', value: '2800 Lumens Peak per panel' },
      { group: 'Color Temp', key: 'Range', value: '2900K - 7000K (CRI 95+)' },
      { group: 'Mounting', key: 'Arm', value: 'Telescopic Aluminum Desk Clamp (up to 120cm)' }
    ],
    highlights: ['Multi-Layer Diffusion for 0% Glare', 'Wi-Fi & Bluetooth App Color Control', 'Telescopic Solid Steel Clamp Arms']
  },
  {
    title: 'Apex Stealth Tri-Mode Wireless Ergonomic Mouse',
    slug: 'apex-stealth-wireless-mouse',
    shortDescription: 'Ergonomic 26,000 DPI optical mouse with silent micro-switches and dual magnetic scroll wheels.',
    description: 'Engineered for all-day software development and creative design precision. Features thumb gesture button, dual fast-scrolling wheel, and 90-day USB-C battery life.',
    category: { name: 'Creator & Studio Gear', slug: 'creator-gear' },
    brand: { name: 'ApexKey', slug: 'apexkey' },
    basePrice: 89.00,
    compareAtPrice: 109.00,
    baseStock: 30,
    baseSku: 'APEX-MSE-BASE',
    badge: 'new',
    featured: false,
    tags: ['mouse', 'wireless', 'ergonomic', 'creator', 'productivity'],
    images: [
      { url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80', alt: 'Ergonomic Mouse on desk', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'APEX-MSE-BLK',
        name: 'Matte Charcoal Black',
        price: 89.00,
        compareAtPrice: 109.00,
        stock: 18,
        attributes: { color: 'Charcoal Black' },
        images: [{ url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80', alt: 'Black Mouse' }]
      },
      {
        sku: 'APEX-MSE-WHT',
        name: 'Chalk Minimalist White',
        price: 89.00,
        compareAtPrice: 109.00,
        stock: 12,
        attributes: { color: 'Chalk White' },
        images: [{ url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80', alt: 'White Mouse' }]
      }
    ],
    specifications: [
      { group: 'Sensor', key: 'DPI', value: '26,000 DPI PixArt Optical Sensor' },
      { group: 'Battery', key: 'Life', value: '90 Days on full USB-C charge' },
      { group: 'Switches', key: 'Silence', value: '90% Silent Tactile Micro-Switches' }
    ],
    highlights: ['Hyper-Fast Magnetic Infinite Scroll Wheel', '90-Day All-Day Ergonomic Battery Life', 'Tri-Mode: 2.4GHz + Bluetooth 5.3 + Wired']
  },
  {
    title: 'AuraStream 4-Channel Broadcast Audio Mixer',
    slug: 'aurastream-studio-mixer',
    shortDescription: 'All-in-one broadcast mixer with motorized faders, RGB sound pads, and hardware voice effects.',
    description: 'The complete command center for podcasters and streamers. Control game audio, voice chat, music, and microphone levels independently with dedicated motorized faders and instant soundboard triggers.',
    category: { name: 'Creator & Studio Gear', slug: 'creator-gear' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    basePrice: 299.00,
    compareAtPrice: 349.00,
    baseStock: 15,
    baseSku: 'AURA-MIX-BASE',
    badge: 'featured',
    featured: false,
    tags: ['mixer', 'audio', 'streaming', 'broadcast', 'creator'],
    images: [
      { url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80', alt: 'Audio Mixer Controller', isPrimary: true, order: 1 }
    ],
    variants: [
      {
        sku: 'AURA-MIX-PRO',
        name: 'Studio Mixer Pro 4-Channel',
        price: 299.00,
        compareAtPrice: 349.00,
        stock: 15,
        attributes: { model: '4-Channel Motorized' },
        images: [{ url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80', alt: 'Pro Audio Mixer' }]
      }
    ],
    specifications: [
      { group: 'Channels', key: 'Faders', value: '4 Motorized 100mm Smooth Faders' },
      { group: 'Pads', key: 'Soundboard', value: '6 Programmable RGB Velvet Touch Pads' },
      { group: 'DSP', key: 'Effects', value: 'Hardware Noise Gate, Equalizer, Compressor & Reverb' }
    ],
    highlights: ['4 Smooth Motorized Channels', '6 RGB Velocity-Sensitive Sound Pads', 'Built-in Hardware Voice Processing DSP']
  }
];

async function seedCatalog() {
  try {
    logger.info('[SeedCatalog]: Starting production catalog synchronization...');

    // 1. Synchronize Categories in MongoDB
    const categoryMap = {};
    for (const catData of SEED_CATEGORIES) {
      let category = await Category.findOne({ slug: catData.slug });
      if (!category) {
        category = await Category.create(catData);
        logger.info(`[SeedCatalog]: Created category ${catData.name} (${catData.slug})`);
      } else {
        await Category.updateOne({ slug: catData.slug }, { $set: catData });
      }
      categoryMap[catData.slug] = category;
    }

    // 2. Synchronize Brands in MongoDB
    const brandMap = {};
    for (const brandData of SEED_BRANDS) {
      let brand = await Brand.findOne({ slug: brandData.slug });
      if (!brand) {
        brand = await Brand.create(brandData);
        logger.info(`[SeedCatalog]: Created brand ${brandData.name} (${brandData.slug})`);
      } else {
        await Brand.updateOne({ slug: brandData.slug }, { $set: brandData });
      }
      brandMap[brandData.slug] = brand;
    }

    // 3. Synchronize Products in MongoDB & PostgreSQL Pricing / Inventory
    let totalProducts = 0;
    let totalSkus = 0;

    for (const pData of SEED_PRODUCTS) {
      const categoryDoc = categoryMap[pData.category.slug];
      const brandDoc = brandMap[pData.brand.slug];

      if (!categoryDoc || !brandDoc) {
        logger.warn(`[SeedCatalog]: Skipping product ${pData.title} due to missing category/brand.`);
        continue;
      }

      let product = await Product.findOne({ slug: pData.slug });
      const productFields = {
        title: pData.title,
        slug: pData.slug,
        shortDescription: pData.shortDescription,
        description: pData.description,
        category: { id: String(categoryDoc._id), name: categoryDoc.name, slug: categoryDoc.slug },
        brand: { id: String(brandDoc._id), name: brandDoc.name, slug: brandDoc.slug },
        badge: pData.badge || 'featured',
        featured: pData.featured || false,
        status: 'active',
        tags: pData.tags || [],
        images: pData.images || [],
        variants: pData.variants || [],
        specifications: pData.specifications || [],
        highlights: pData.highlights || []
      };

      if (!product) {
        product = await Product.create(productFields);
      } else {
        await Product.updateOne({ slug: pData.slug }, { $set: productFields });
      }

      const mongoId = String(product._id);

      // Populate PostgreSQL Authoritative SSoT
      await PostgresClient.withTransaction(async (client) => {
        // Base SKU price & stock
        await client.query(`
          INSERT INTO product_prices (product_mongo_id, variant_sku, price, compare_at_price, is_base, currency)
          VALUES ($1, $2, $3, $4, true, 'USD')
          ON CONFLICT (variant_sku) DO UPDATE
          SET price = EXCLUDED.price, compare_at_price = EXCLUDED.compare_at_price, product_mongo_id = EXCLUDED.product_mongo_id, updated_at = CURRENT_TIMESTAMP
        `, [mongoId, pData.baseSku, pData.basePrice, pData.compareAtPrice || null]);

        await client.query(`
          INSERT INTO inventory (product_mongo_id, sku, quantity_available, quantity_reserved, reorder_threshold, unit_cost)
          VALUES ($1, $2, $3, 0, 5, 0)
          ON CONFLICT (sku) DO UPDATE
          SET quantity_available = EXCLUDED.quantity_available, quantity_reserved = 0, product_mongo_id = EXCLUDED.product_mongo_id, updated_at = CURRENT_TIMESTAMP
        `, [mongoId, pData.baseSku, pData.baseStock || 20]);

        // Variant prices & stocks
        for (const v of (pData.variants || [])) {
          await client.query(`
            INSERT INTO product_prices (product_mongo_id, variant_sku, price, compare_at_price, is_base, currency)
            VALUES ($1, $2, $3, $4, false, 'USD')
            ON CONFLICT (variant_sku) DO UPDATE
            SET price = EXCLUDED.price, compare_at_price = EXCLUDED.compare_at_price, product_mongo_id = EXCLUDED.product_mongo_id, updated_at = CURRENT_TIMESTAMP
          `, [mongoId, v.sku, v.price, v.compareAtPrice || null]);

          await client.query(`
            INSERT INTO inventory (product_mongo_id, sku, quantity_available, quantity_reserved, reorder_threshold, unit_cost)
            VALUES ($1, $2, $3, 0, 5, 0)
            ON CONFLICT (sku) DO UPDATE
            SET quantity_available = EXCLUDED.quantity_available, quantity_reserved = 0, product_mongo_id = EXCLUDED.product_mongo_id, updated_at = CURRENT_TIMESTAMP
          `, [mongoId, v.sku, v.stock || 10]);
        }
      });

      totalProducts++;
      totalSkus += 1 + (pData.variants?.length || 0);
    }

    logger.info(`[SeedCatalog]: Catalog sync finished. Synchronized ${totalProducts} Products across ${totalSkus} SKUs.`);
    return { success: true, count: totalProducts, skus: totalSkus };
  } catch (err) {
    logger.error('[SeedCatalog]: Failed to seed catalog:', err);
    throw err;
  }
}

seedCatalog.seedCatalog = seedCatalog;
seedCatalog.SEED_CATEGORIES = SEED_CATEGORIES;
seedCatalog.SEED_BRANDS = SEED_BRANDS;
seedCatalog.SEED_PRODUCTS = SEED_PRODUCTS;

module.exports = seedCatalog;


