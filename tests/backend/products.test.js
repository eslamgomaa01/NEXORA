const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { inspectMagicNumbers, processAndSaveFile, UPLOAD_DIR } = require('../../backend/src/security/fileUploader');
const CategoriesService = require('../../backend/src/services/categories.service');
const BrandsService = require('../../backend/src/services/brands.service');
const ProductsService = require('../../backend/src/services/products.service');
const Product = require('../../backend/src/models/mongodb/Product');

async function runProductsTests() {
  console.log('\n--- Running Phase 4 Products, Categories, Variants & Upload Security Tests ---');
  const runId = Date.now();

  // 1. Testing Magic Number File Upload Inspection & Executable Defense (including AVIF)
  console.log('1. Testing Magic Number File Upload Inspection (JPEG, PNG, WebP, AVIF)...');
  const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const validWebp = Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00,
    0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20
  ]);
  // ISOBMFF box with brand 'avif'
  const validAvif = Buffer.from([
    0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70,
    0x61, 0x76, 0x69, 0x66, 0x00, 0x00, 0x00, 0x00,
    0x6d, 0x69, 0x66, 0x31, 0x61, 0x76, 0x69, 0x66
  ]);
  // ISOBMFF box with brand 'avis'
  const validAvis = Buffer.from([
    0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70,
    0x61, 0x76, 0x69, 0x73, 0x00, 0x00, 0x00, 0x00
  ]);
  const nonImageText = Buffer.from('PLAIN_TEXT_CONTENT_NOT_IMAGE');
  const arbitraryBinary = Buffer.from([0x00, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88, 0x99, 0xaa, 0xbb]);
  const fakeAvif = Buffer.from([0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x6e, 0x6f, 0x70, 0x65]);

  assert.strictEqual(inspectMagicNumbers(validJpeg), 'image/jpeg', 'JPEG magic number must be recognized');
  assert.strictEqual(inspectMagicNumbers(validPng), 'image/png', 'PNG magic number must be recognized');
  assert.strictEqual(inspectMagicNumbers(validWebp), 'image/webp', 'WebP magic number must be recognized');
  assert.strictEqual(inspectMagicNumbers(validAvif), 'image/avif', 'AVIF magic number must be recognized');
  assert.strictEqual(inspectMagicNumbers(validAvis), 'image/avif', 'AVIS sequence must be recognized as image/avif');
  assert.strictEqual(inspectMagicNumbers(nonImageText), null, 'Plain text payload must be rejected');
  assert.strictEqual(inspectMagicNumbers(arbitraryBinary), null, 'Non-image binary payload must be rejected');
  assert.strictEqual(inspectMagicNumbers(fakeAvif), null, 'Malformed AVIF brand must be rejected');
  console.log('   ✔ Magic-number inspection for JPEG, PNG, WebP, and AVIF passed.');

  // 2. Testing End-to-End AVIF and Image Upload Acceptance & Rejection
  console.log('2. Testing End-to-End Image & AVIF Upload Processing...');
  const uploadedAvif = await processAndSaveFile({
    originalname: 'test-photo.avif',
    buffer: validAvif,
    size: validAvif.length
  });
  assert.ok(uploadedAvif.filename.endsWith('.avif'), 'Filename must preserve .avif extension');
  assert.strictEqual(uploadedAvif.mimeType, 'image/avif', 'Mime type must be image/avif');
  assert.ok(uploadedAvif.url.startsWith('/uploads/img_'), 'URL must match sanitized uploads pattern');

  // Verify file exists on disk, then clean up test file
  const writtenFilePath = path.join(UPLOAD_DIR, uploadedAvif.filename);
  assert.ok(fs.existsSync(writtenFilePath), 'AVIF file must be safely written to disk');
  fs.unlinkSync(writtenFilePath);

  // Test Extension/MIME mismatch rejection (e.g. JPEG bytes with .avif extension)
  let mismatchCaught = false;
  try {
    await processAndSaveFile({
      originalname: 'spoofed.avif',
      buffer: validJpeg,
      size: validJpeg.length
    });
  } catch (e) {
    mismatchCaught = true;
  }
  assert.ok(mismatchCaught, 'Extension and binary MIME mismatch must be rejected');

  // Test Script content with .avif extension rejection
  let scriptCaught = false;
  try {
    await processAndSaveFile({
      originalname: 'malicious.avif',
      buffer: Buffer.from('console.log("malicious code");'),
      size: 30
    });
  } catch (e) {
    scriptCaught = true;
  }
  assert.ok(scriptCaught, 'Script payload renamed to .avif must be rejected');
  console.log('   ✔ AVIF and multi-format upload acceptance and security defense passed.');

  // 3. Testing Canonical Product DTO Schema Generation
  console.log('3. Testing Canonical Product DTO Schema Formatter...');
  const mockMongoDoc = {
    _id: '6601a0000000000000000001',
    slug: 'aurasound-pro-test',
    title: 'AuraSound Pro Headphones',
    shortDescription: 'Studio wireless acoustics.',
    description: 'Full description of the studio headphones.',
    category: { name: 'Audio', slug: 'audio' },
    brand: { name: 'AuraAudio', slug: 'auraaudio' },
    images: [{ url: '/images/aurasound.jpg', alt: 'Main', isPrimary: true, order: 1 }],
    badge: 'featured',
    featured: true,
    ratings: { average: 4.9, count: 128 },
    variants: [
      { _id: '6601a0000000000000000011', sku: 'AURA-BLK', name: 'Black' },
      { _id: '6601a0000000000000000012', sku: 'AURA-SLV', name: 'Silver' }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const mockPrices = [
    { variant_sku: 'AURA-BLK', price: '299.00', compare_at_price: '349.00', currency: 'USD', is_base: true },
    { variant_sku: 'AURA-SLV', price: '319.00', compare_at_price: null, currency: 'USD', is_base: false }
  ];

  const mockInventories = [
    { sku: 'AURA-BLK', quantity_available: 20, quantity_reserved: 2 },
    { sku: 'AURA-SLV', quantity_available: 15, quantity_reserved: 0 }
  ];

  const canonicalDto = ProductsService.formatCanonicalProduct(mockMongoDoc, mockPrices, mockInventories);

  assert.strictEqual(canonicalDto.id, '6601a0000000000000000001');
  assert.strictEqual(canonicalDto.slug, 'aurasound-pro-test');
  assert.strictEqual(canonicalDto.price, 299.00, 'Price must be parsed float number');
  assert.strictEqual(canonicalDto.compareAtPrice, 349.00);
  assert.strictEqual(canonicalDto.isPriceValid, true);
  assert.strictEqual(canonicalDto.isAvailable, true);
  assert.strictEqual(canonicalDto.stockQuantity, 35, 'Total stock must equal sum of variant inventories');
  assert.strictEqual(canonicalDto.variants.length, 2);
  assert.strictEqual(canonicalDto.variants[0].sku, 'AURA-BLK');
  assert.strictEqual(canonicalDto.variants[0].price, 299.00);
  assert.strictEqual(canonicalDto.variants[0].stockQuantity, 20);
  assert.strictEqual(canonicalDto.variants[1].sku, 'AURA-SLV');
  assert.strictEqual(canonicalDto.variants[1].price, 319.00);
  assert.strictEqual(canonicalDto.variants[1].stockQuantity, 15);
  console.log('   ✔ Canonical Product DTO schema strictly formatted and validated.');

  // 4. Testing Unpriced Product DTO State
  console.log('4. Testing Unpriced Product DTO State (price: null, isAvailable: false)...');
  const unpricedDto = ProductsService.formatCanonicalProduct(mockMongoDoc, [], []);
  assert.strictEqual(unpricedDto.price, null, 'Unpriced product must have price === null');
  assert.strictEqual(unpricedDto.isPriceValid, false, 'isPriceValid must be false for unpriced product');
  assert.strictEqual(unpricedDto.isAvailable, false, 'isAvailable must be false for unpriced product');
  assert.strictEqual(unpricedDto.stockQuantity, 0);
  console.log('   ✔ Unpriced product handled safely with price: null and isAvailable: false.');

  console.log('\n✔ All Phase 4 Products, Categories, Variants & Upload Security tests passed 100%!\n');
}

module.exports = runProductsTests;

if (require.main === module) {
  runProductsTests().catch((err) => {
    console.error('Phase 4 Test Failure:', err);
    process.exit(1);
  });
}
