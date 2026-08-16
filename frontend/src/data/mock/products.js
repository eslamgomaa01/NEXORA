/**
 * NEXORA Enterprise — Mock Product Catalog Dataset
 * Strictly structured to match MongoDB Product Schema
 */

export const mockProducts = [
  {
    id: 'prod-01',
    title: 'AuraSound Pro Wireless Noise-Cancelling Headphones',
    slug: 'aurasound-pro-wireless-headphones',
    sku: 'AUR-HP-001',
    brand: { name: 'AuraTech Audio', slug: 'auratech-audio' },
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    basePrice: 299.00,
    compareAtPrice: 349.00,
    discountPercentage: 14,
    rating: 4.9,
    reviewCount: 128,
    stockCount: 42,
    stockStatus: 'in_stock',
    isNew: true,
    isSale: true,
    isFeatured: true,
    isBestSeller: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Pro Studio Black' },
      { url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Pro Angle View' },
      { url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Pro Ear Cups' }
    ],
    shortDescription: 'Custom 40mm beryllium drivers, hybrid active noise cancellation, and 38-hour battery life.',
    description: 'The AuraSound Pro delivers unrivaled acoustic immersion engineered for studio producers and discerning listeners. Featuring custom 40mm beryllium drivers, ultra-low distortion DSP algorithms, and ambient adaptive hybrid ANC, every subtle layer of your audio emerges with breathtaking spatial clarity.',
    features: [
      'Hybrid Adaptive Active Noise Cancellation with Transparency Mode',
      'Custom 40mm Beryllium Dynamic Transducers (4Hz – 45,000Hz)',
      'Up to 38 hours playback with ANC enabled; 10-min fast charge yields 5 hours',
      'Dual MEMS beamforming microphones with AI environmental noise suppression',
      'Multipoint Bluetooth 5.4 with LDAC, AAC, and aptX Lossless codecs'
    ],
    specifications: [
      { group: 'Audio', key: 'Driver Size', value: '40mm Custom Beryllium' },
      { group: 'Audio', key: 'Frequency Response', value: '4Hz - 45,000Hz' },
      { group: 'Audio', key: 'Impedance', value: '32 Ohms' },
      { group: 'Battery', key: 'Battery Life', value: '38 Hours (ANC On) / 50 Hours (ANC Off)' },
      { group: 'Battery', key: 'Charging Port', value: 'USB-C Fast Charging (PD 3.0)' },
      { group: 'Connectivity', key: 'Bluetooth', value: 'Version 5.4 Multipoint (15m range)' },
      { group: 'Physical', key: 'Weight', value: '265 grams' }
    ],
    variants: [
      { name: 'Matte Obsidian', colorHex: '#1e293b', sku: 'AUR-HP-001-OBS' },
      { name: 'Silver Platinum', colorHex: '#cbd5e1', sku: 'AUR-HP-001-SLV' },
      { name: 'Midnight Navy', colorHex: '#1e3a8a', sku: 'AUR-HP-001-NVY' }
    ]
  },
  {
    id: 'prod-02',
    title: 'NovaBook Pro 16 Creator Workstation Laptop',
    slug: 'novabook-pro-16-creator-laptop',
    sku: 'NOV-NB-1601',
    brand: { name: 'NovaCore Systems', slug: 'novacore-systems' },
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    basePrice: 1899.00,
    compareAtPrice: 2099.00,
    discountPercentage: 10,
    rating: 4.9,
    reviewCount: 94,
    stockCount: 18,
    stockStatus: 'in_stock',
    isNew: true,
    isSale: true,
    isFeatured: true,
    isBestSeller: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'NovaBook Pro 16 Top View' },
      { url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', alt: 'NovaBook Pro 16 Open Display' }
    ],
    shortDescription: '16-inch 3.2K 120Hz OLED Display, 14-Core CPU, 32GB LPDDR5X RAM, 1TB NVMe PCIe 4.0 SSD.',
    description: 'Designed for developers, creators, and computational researchers, the NovaBook Pro 16 pairs vapor-chamber cooling with ultra-dense multi-threaded performance. The calibrated 3.2K OLED display offers 100% DCI-P3 color accuracy and 600 nits peak brightness.',
    features: [
      '16.0" 3.2K (3200 x 2000) 120Hz OLED HDR NanoEdge Display (100% DCI-P3)',
      '14-Core 5.1GHz High-Performance Processor with Neural NPU Accelerators',
      '32GB Ultra-Fast 7500MHz LPDDR5X RAM & 1TB Gen4 NVMe SSD',
      'Dual Thunderbolt 4 / USB4 ports with 100W PD and 8K DisplayPort',
      '99.9Wh Battery delivering up to 16 hours of mixed productivity'
    ],
    specifications: [
      { group: 'Display', key: 'Screen Size', value: '16.0-inch OLED (120Hz Variable)' },
      { group: 'Performance', key: 'Processor', value: '14-Core 28-Thread (Up to 5.1GHz)' },
      { group: 'Memory', key: 'RAM', value: '32GB LPDDR5X 7500MHz' },
      { group: 'Storage', key: 'Capacity', value: '1TB NVMe M.2 PCIe 4.0' },
      { group: 'Battery', key: 'Capacity', value: '99.9 Watt-hours (Flight Safe)' }
    ],
    variants: [
      { name: 'Space Gray', colorHex: '#475569', sku: 'NOV-NB-1601-GRY' },
      { name: 'Silver Lunar', colorHex: '#e2e8f0', sku: 'NOV-NB-1601-SLV' }
    ]
  },
  {
    id: 'prod-03',
    title: 'PulseFit Ultra Biometric Smartwatch & GPS',
    slug: 'pulsefit-ultra-biometric-smartwatch',
    sku: 'PLS-WT-003',
    brand: { name: 'PulseFit Labs', slug: 'pulsefit-labs' },
    category: { name: 'Wearable Tech', slug: 'wearable-tech' },
    basePrice: 249.00,
    compareAtPrice: 289.00,
    discountPercentage: 14,
    rating: 4.8,
    reviewCount: 215,
    stockCount: 65,
    stockStatus: 'in_stock',
    isNew: false,
    isSale: true,
    isFeatured: true,
    isBestSeller: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', alt: 'PulseFit Ultra Smartwatch Front' },
      { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80', alt: 'PulseFit Ultra on Wrist' }
    ],
    shortDescription: 'Dual-frequency GPS, ECG, optical SpO2, sapphire glass, and 14-day battery endurance.',
    description: 'Track sports performance, circadian rhythms, cardiovascular recovery, and navigation in any climate. Encased in Grade 5 Titanium with sapphire crystal glass, the PulseFit Ultra offers 5ATM water resistance and tactical dual-band GNSS tracking.',
    features: [
      'Medical-grade ECG and Continuous HRV monitoring',
      'Dual-Band Multi-Constellation GPS with offline topographic maps',
      '1.43" Always-On AMOLED Display with 2,000 nits outdoor sunlight mode',
      'Titanium Grade 5 chassis with Sapphire Crystal glass lens',
      '14 days battery life in smartwatch mode / 48 hours continuous GPS tracking'
    ],
    specifications: [
      { group: 'Sensors', key: 'Biometrics', value: 'ECG, Optical Heart Rate, SpO2, Skin Temp' },
      { group: 'Display', key: 'Type', value: '1.43" AMOLED (466x466) Sapphire' },
      { group: 'Water Rating', key: 'Water Resistance', value: '5 ATM (50 meters swim-proof)' },
      { group: 'Battery', key: 'Endurance', value: '14 Days standard / 48h GPS' }
    ],
    variants: [
      { name: 'Titanium Raw', colorHex: '#94a3b8', sku: 'PLS-WT-003-RAW' },
      { name: 'Stealth Black', colorHex: '#0f172a', sku: 'PLS-WT-003-BLK' }
    ]
  },
  {
    id: 'prod-04',
    title: 'Vortex Apex Mechanical Gaming Keyboard',
    slug: 'vortex-apex-mechanical-gaming-keyboard',
    sku: 'VTX-KB-750',
    brand: { name: 'Vortex Gaming', slug: 'vortex-gaming' },
    category: { name: 'Gaming Gear', slug: 'gaming-gear' },
    basePrice: 149.00,
    compareAtPrice: 179.00,
    discountPercentage: 17,
    rating: 4.8,
    reviewCount: 76,
    stockCount: 30,
    stockStatus: 'in_stock',
    isNew: true,
    isSale: true,
    isFeatured: true,
    isBestSeller: false,
    images: [
      { url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', alt: 'Vortex Apex Keyboard' },
      { url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80', alt: 'Vortex Apex RGB Detail' }
    ],
    shortDescription: 'Hall-Effect Magnetic Switches, 8000Hz Polling Rate, Gasket-Mounted CNC Aluminum Frame.',
    description: 'Experience sub-millimeter rapid-trigger actuation with magnetic Hall-Effect switches. Features custom gasket dampening, factory-lubricated stabilizers, and per-key RGB backlighting.',
    features: [
      'Rapid Trigger Hall-Effect Magnetic Switches with 0.1mm - 4.0mm adjustable actuation',
      'True 8,000Hz USB polling rate for ultra-low 0.125ms input latency',
      'Solid CNC Anodized Aluminum 75% compact keyboard layout',
      'Gasket mount with 5-layer acoustic dampening foam',
      'Tri-mode connectivity: 2.4GHz wireless, Bluetooth 5.2, and braided USB-C'
    ],
    specifications: [
      { group: 'Switches', key: 'Type', value: 'Hall-Effect Magnetic Analog Switches' },
      { group: 'Polling', key: 'Rate', value: '8000Hz Wired / 1000Hz Wireless' },
      { group: 'Keycaps', key: 'Material', value: 'Doubleshot PBT Cherry Profile' },
      { group: 'Layout', key: 'Form Factor', value: '75% Compact (82 Keys + Rotary Dial)' }
    ],
    variants: [
      { name: 'Anodized Black', colorHex: '#18181b', sku: 'VTX-KB-750-BLK' },
      { name: 'Glacier White', colorHex: '#f1f5f9', sku: 'VTX-KB-750-WHT' }
    ]
  },
  {
    id: 'prod-05',
    title: 'Lumina Aura Smart Ambient Lighting System',
    slug: 'lumina-aura-smart-ambient-lighting',
    sku: 'LUM-LT-400',
    brand: { name: 'Lumina Home', slug: 'lumina-home' },
    category: { name: 'Smart Home Devices', slug: 'smart-home' },
    basePrice: 119.00,
    compareAtPrice: 139.00,
    discountPercentage: 14,
    rating: 4.7,
    reviewCount: 52,
    stockCount: 22,
    stockStatus: 'in_stock',
    isNew: false,
    isSale: false,
    isFeatured: true,
    isBestSeller: false,
    images: [
      { url: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80', alt: 'Lumina Aura Ambient Light' },
      { url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80', alt: 'Lumina Aura Living Room' }
    ],
    shortDescription: '16M colors, Matter & Thread support, screen dynamic audio synchronization.',
    description: 'Elevate your living or gaming workspace with dynamic gradient lighting that syncs rhythmically with display pixels and music. Compatible with Apple Home, Google Home, and Home Assistant via Matter over Thread.',
    features: [
      'Matter over Thread universal smart home connectivity',
      'Dynamic 16.8 million color gradients with 64 individually addressable zones',
      'Ultra-fast HDMI / PC audio sync with zero perceptible latency',
      'Circadian rhythm schedule for healthy sleep and wake cycles'
    ],
    specifications: [
      { group: 'Lighting', key: 'Brightness', value: '1800 Lumens (CRI > 95)' },
      { group: 'Protocol', key: 'Smart Standard', value: 'Matter / Thread / Wi-Fi 6' },
      { group: 'Power', key: 'Consumption', value: '24W Max' }
    ],
    variants: [
      { name: 'Starter Kit (2 Lightbars + Bridge)', sku: 'LUM-LT-400-KIT' }
    ]
  },
  {
    id: 'prod-06',
    title: 'OptiView X5 Full-Frame Mirrorless Cinema Camera',
    slug: 'optiview-x5-full-frame-cinema-camera',
    sku: 'OPT-CAM-500',
    brand: { name: 'OptiView Optics', slug: 'optiview-optics' },
    category: { name: 'Cameras & Photography', slug: 'cameras-photography' },
    basePrice: 2499.00,
    compareAtPrice: 2799.00,
    discountPercentage: 11,
    rating: 5.0,
    reviewCount: 41,
    stockCount: 8,
    stockStatus: 'low_stock',
    isNew: true,
    isSale: false,
    isFeatured: true,
    isBestSeller: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', alt: 'OptiView X5 Body' },
      { url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80', alt: 'OptiView X5 with Lens' }
    ],
    shortDescription: '45MP Back-Illuminated CMOS Sensor, 8K 60p RAW internal video, 5-Axis IBIS.',
    description: 'The OptiView X5 represents the pinnacle of commercial photography and cinema engineering. Capture 45 megapixel stills with 15+ stops of dynamic range, or film 8K 60fps ProRes RAW directly to dual CFexpress Type B cards.',
    features: [
      '45.2MP Full-Frame BSI CMOS Sensor with AI subject autofocus tracking',
      'Internal 8K 60p RAW & 4K 120p 10-bit 4:2:2 video recording',
      'In-Body 5-Axis Image Stabilization up to 8.5 stops of shake correction',
      'Dual CFexpress Type B and SD UHS-II memory slots',
      'Weather-sealed magnesium alloy chassis with active sensor cooling'
    ],
    specifications: [
      { group: 'Sensor', key: 'Resolution', value: '45.2 Megapixels Full Frame' },
      { group: 'Video', key: 'Max Format', value: '8K 60fps ProRes RAW Internal' },
      { group: 'ISO Range', key: 'Sensitivity', value: 'ISO 64 - 25,600 (Expanded 32-102,400)' },
      { group: 'Stabilization', key: 'IBIS', value: '8.5 Stops 5-Axis Sensor-Shift' }
    ],
    variants: [
      { name: 'Body Only', sku: 'OPT-CAM-500-BODY' },
      { name: 'Body + 24-70mm f/2.8 Lens Kit (+$800)', sku: 'OPT-CAM-500-KIT' }
    ]
  },
  {
    id: 'prod-07',
    title: 'ChargeCraft MagPower 100W GaN Desktop Charger',
    slug: 'chargecraft-magpower-100w-gan-charger',
    sku: 'CHG-GAN-100',
    brand: { name: 'ChargeCraft', slug: 'chargecraft' },
    category: { name: 'Mobile Accessories', slug: 'mobile-accessories' },
    basePrice: 79.00,
    compareAtPrice: 99.00,
    discountPercentage: 20,
    rating: 4.8,
    reviewCount: 310,
    stockCount: 88,
    stockStatus: 'in_stock',
    isNew: false,
    isSale: true,
    isFeatured: false,
    isBestSeller: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', alt: 'ChargeCraft 100W Charger' }
    ],
    shortDescription: 'Gallium Nitride (GaN III) 4-Port USB-C/USB-A fast charging station.',
    description: 'Power your laptop, tablet, phone, and headphones simultaneously from a single compact desktop outlet. Intelligent dynamic power distribution delivers up to 100W via single USB-C.',
    features: [
      'GaN III Semiconductor technology with 40% smaller footprint',
      '3x USB-C PD 3.0 (up to 100W) + 1x USB-A QC 4+ ports',
      'Active thermal monitoring protects against over-voltage and overheating',
      'Foldable plug pins with universal 100-240V international compatibility'
    ],
    specifications: [
      { group: 'Output', key: 'Total Wattage', value: '100W Max' },
      { group: 'Ports', key: 'Configuration', value: '3x USB-C + 1x USB-A' }
    ],
    variants: [
      { name: 'Matte Charcoal', colorHex: '#334155', sku: 'CHG-GAN-100-CHR' },
      { name: 'Arctic White', colorHex: '#f8fafc', sku: 'CHG-GAN-100-WHT' }
    ]
  },
  {
    id: 'prod-08',
    title: 'MinimalDesk Ergonomic Top-Grain Leather Desk Mat',
    slug: 'minimaldesk-leather-desk-mat',
    sku: 'DSK-MAT-900',
    brand: { name: 'MinimalDesk Co.', slug: 'minimaldesk-co' },
    category: { name: 'Office & Desk Setup', slug: 'office-desk-setup' },
    basePrice: 59.00,
    compareAtPrice: 69.00,
    discountPercentage: 14,
    rating: 4.7,
    reviewCount: 88,
    stockCount: 45,
    stockStatus: 'in_stock',
    isNew: false,
    isSale: false,
    isFeatured: false,
    isBestSeller: false,
    images: [
      { url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80', alt: 'MinimalDesk Leather Mat' }
    ],
    shortDescription: '900x400mm waterproof vegan leather surface with non-slip suede backing.',
    description: 'Transform your desk into an organized, tactile workspace. Water-resistant coating protects against coffee spills while providing silky mouse glide and wrist comfort.',
    features: [
      'Extra large 900mm x 400mm dimensions accommodating full keyboard and mouse',
      'Dual-sided design: Smooth micro-textured vegan leather & natural felt cork backing',
      'Waterproof, oil-proof, and easily wipes clean in seconds',
      'Reinforced perimeter stitching prevents fraying over years of use'
    ],
    specifications: [
      { group: 'Dimensions', key: 'Size', value: '900 x 400 x 2.2 mm' },
      { group: 'Materials', key: 'Surface', value: 'Premium Eco-Vegan Leather' }
    ],
    variants: [
      { name: 'Cognac Brown', colorHex: '#9a3412', sku: 'DSK-MAT-900-BRN' },
      { name: 'Midnight Black', colorHex: '#0f172a', sku: 'DSK-MAT-900-BLK' },
      { name: 'Forest Green', colorHex: '#14532d', sku: 'DSK-MAT-900-GRN' }
    ]
  },
  {
    id: 'prod-09',
    title: 'AuraSound Studio DAC & Headphone Amplifier',
    slug: 'aurasound-studio-dac-headphone-amp',
    sku: 'AUR-DAC-200',
    brand: { name: 'AuraTech Audio', slug: 'auratech-audio' },
    category: { name: 'Audio & Sound', slug: 'audio-sound' },
    basePrice: 199.00,
    compareAtPrice: 229.00,
    discountPercentage: 13,
    rating: 4.9,
    reviewCount: 37,
    stockCount: 15,
    stockStatus: 'in_stock',
    isNew: true,
    isSale: false,
    isFeatured: false,
    isBestSeller: false,
    images: [
      { url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80', alt: 'AuraSound Studio DAC' }
    ],
    shortDescription: '32-Bit 768kHz DSD512 MQA Desktop DAC with Balanced 4.4mm Output.',
    description: 'Engineered for planar magnetic and high-impedance dynamic headphones. Achieves a signal-to-noise ratio exceeding 123dB with vanishingly low distortion.',
    features: [
      'Dual ESS Sabre ES9038Q2M DAC chips with dedicated XMOS XU208 processor',
      'Supports Native DSD512, 32-Bit/768kHz PCM, and Full MQA Hardware Decoding',
      'Dual outputs: 6.35mm single-ended and 4.4mm fully balanced pentaconn',
      'CNC machined unibody aluminum enclosure with precision stepped volume potentiometer'
    ],
    specifications: [
      { group: 'Audio', key: 'THD+N', value: '< 0.0002%' },
      { group: 'Output', key: 'Balanced Power', value: '1500mW @ 32 Ohms' }
    ],
    variants: [
      { name: 'Anodized Silver', colorHex: '#cbd5e1', sku: 'AUR-DAC-200-SLV' }
    ]
  },
  {
    id: 'prod-10',
    title: 'Vortex Phantom Ultralight Wireless Gaming Mouse',
    slug: 'vortex-phantom-ultralight-wireless-mouse',
    sku: 'VTX-MS-330',
    brand: { name: 'Vortex Gaming', slug: 'vortex-gaming' },
    category: { name: 'Gaming Gear', slug: 'gaming-gear' },
    basePrice: 99.00,
    compareAtPrice: 119.00,
    discountPercentage: 17,
    rating: 4.8,
    reviewCount: 142,
    stockCount: 50,
    stockStatus: 'in_stock',
    isNew: false,
    isSale: true,
    isFeatured: true,
    isBestSeller: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80', alt: 'Vortex Phantom Mouse' }
    ],
    shortDescription: '49g Featherweight magnesium alloy shell, 30,000 DPI optical sensor, 4K polling.',
    description: 'Designed for esports athletes demanding effortless micro-adjustments. Features 100% virgin PTFE skates and optical microswitches rated for 90 million clicks.',
    features: [
      'Ultra-lightweight 49-gram magnesium skeleton chassis without honeycomb holes',
      'PixArt PAW3395 30K Optical Sensor with 750 IPS tracking speed',
      'Optical switch triggers immune to debounce delay and double-clicking',
      'Up to 80 hours continuous battery on 2.4GHz low latency wireless'
    ],
    specifications: [
      { group: 'Sensor', key: 'DPI', value: '100 - 30,000 Adjustable' },
      { group: 'Weight', key: 'Mass', value: '49 grams' }
    ],
    variants: [
      { name: 'Phantom Black', colorHex: '#09090b', sku: 'VTX-MS-330-BLK' },
      { name: 'Ghost White', colorHex: '#ffffff', sku: 'VTX-MS-330-WHT' }
    ]
  },
  {
    id: 'prod-11',
    title: 'NovaDisplay 32" 4K 144Hz Mini-LED Professional Monitor',
    slug: 'novadisplay-32-4k-miniled-monitor',
    sku: 'NOV-MON-320',
    brand: { name: 'NovaCore Systems', slug: 'novacore-systems' },
    category: { name: 'Computing & Laptops', slug: 'computing-laptops' },
    basePrice: 999.00,
    compareAtPrice: 1199.00,
    discountPercentage: 16,
    rating: 4.9,
    reviewCount: 63,
    stockCount: 12,
    stockStatus: 'in_stock',
    isNew: true,
    isSale: true,
    isFeatured: true,
    isBestSeller: false,
    images: [
      { url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', alt: 'NovaDisplay 32 Monitor' }
    ],
    shortDescription: '1,152 Local Dimming Zones, 1400 nits HDR, 99% Adobe RGB, 96W USB-C PD.',
    description: 'Precision visual fidelity for color grading, software development, and high-framerate workflows. Quantum dot Mini-LED backlighting achieves true zero-black contrast.',
    features: [
      '32.0" 4K UHD (3840 x 2160) 144Hz IPS panel with 1,152-zone Mini-LED array',
      'VESA DisplayHDR 1400 certified with 1,400 nits peak luminance',
      'Factory calibrated Delta E < 1.0 covering 99% Adobe RGB and 98% DCI-P3',
      'Single-cable USB-C hub with 96W power delivery and Gigabit Ethernet'
    ],
    specifications: [
      { group: 'Panel', key: 'Resolution', value: '3840 x 2160 (4K UHD)' },
      { group: 'Refresh', key: 'Rate', value: '144Hz FreeSync Premium Pro' }
    ],
    variants: [
      { name: 'Ergonomic Stand Model', sku: 'NOV-MON-320-STD' }
    ]
  },
  {
    id: 'prod-12',
    title: 'PulseFit Smart Sleep & Recovery Ring',
    slug: 'pulsefit-smart-sleep-recovery-ring',
    sku: 'PLS-RNG-100',
    brand: { name: 'PulseFit Labs', slug: 'pulsefit-labs' },
    category: { name: 'Wearable Tech', slug: 'wearable-tech' },
    basePrice: 199.00,
    compareAtPrice: 229.00,
    discountPercentage: 13,
    rating: 4.6,
    reviewCount: 89,
    stockCount: 28,
    stockStatus: 'in_stock',
    isNew: true,
    isSale: false,
    isFeatured: false,
    isBestSeller: false,
    images: [
      { url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80', alt: 'PulseFit Smart Ring' }
    ],
    shortDescription: 'Titanium biometric ring tracking sleep stages, temperature variation, and strain.',
    description: 'Weighing less than 4 grams, the PulseFit Smart Ring captures nocturnal HRV, blood oxygen trends, and skin temperature deviations with non-intrusive sensor array.',
    features: [
      'Medical grade PPG infrared sensors measuring pulse rate and HRV directly from finger arteries',
      'Non-allergenic titanium exterior with PVD diamond-like scratch coating',
      'Up to 7 days battery on a single 45-minute inductive charge',
      'Waterproof to 100 meters (suitable for swimming and sauna)'
    ],
    specifications: [
      { group: 'Material', key: 'Chassis', value: 'Aerospace Grade Titanium' },
      { group: 'Battery', key: 'Endurance', value: '7 Days Continuous' }
    ],
    variants: [
      { name: 'Stealth Black (Size 10)', colorHex: '#18181b', sku: 'PLS-RNG-100-BLK' },
      { name: 'Rose Gold (Size 10)', colorHex: '#e0a996', sku: 'PLS-RNG-100-GLD' }
    ]
  }
];

export function getProductBySlug(slug) {
  return mockProducts.find((p) => p.slug === slug) || null;
}

export function getProductsByCategory(categorySlug) {
  return mockProducts.filter((p) => p.category.slug === categorySlug);
}

export function getFeaturedProducts() {
  return mockProducts.filter((p) => p.isFeatured);
}

export function getBestSellerProducts() {
  return mockProducts.filter((p) => p.isBestSeller);
}

export function getNewArrivalProducts() {
  return mockProducts.filter((p) => p.isNew);
}

export function getRelatedProducts(currentSlug, limit = 4) {
  const current = getProductBySlug(currentSlug);
  if (!current) return mockProducts.slice(0, limit);
  return mockProducts
    .filter((p) => p.slug !== currentSlug && p.category.slug === current.category.slug)
    .concat(mockProducts.filter((p) => p.slug !== currentSlug && p.category.slug !== current.category.slug))
    .slice(0, limit);
}
