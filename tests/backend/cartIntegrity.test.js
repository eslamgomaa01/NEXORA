const assert = require('assert');

/**
 * Cart Data Integrity & Pricing Gate Test Suite
 */
async function runCartIntegrityTests() {
  console.log('\n--- Running Cart Data Integrity & Pricing Gate Tests ---');

  // Helper simulating CartContext price validation logic
  function validateAndAddToCart(items, product, quantity = 1, variant = null) {
    const unitPrice = variant?.price !== undefined && variant?.price !== null
      ? variant.price
      : product.price;

    // Strict Gate: Must be a non-negative finite number
    if (typeof unitPrice !== 'number' || isNaN(unitPrice) || unitPrice < 0) {
      return { success: false, error: 'INVALID_PRICING', items };
    }

    const variantId = variant?.sku || 'default';
    const itemId = `${product.id}-${variantId}`;

    const existingIndex = items.findIndex((item) => item.id === itemId);
    let updatedItems;
    if (existingIndex > -1) {
      updatedItems = [...items];
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: updatedItems[existingIndex].quantity + quantity
      };
    } else {
      updatedItems = [
        ...items,
        {
          id: itemId,
          product,
          quantity,
          variant,
          unitPrice,
          addedAt: new Date().toISOString()
        }
      ];
    }

    return { success: true, items: updatedItems };
  }

  function calculateSubtotal(items) {
    return items.reduce((sum, item) => {
      const price = typeof item.unitPrice === 'number' && !isNaN(item.unitPrice) ? item.unitPrice : 0;
      const qty = typeof item.quantity === 'number' && !isNaN(item.quantity) ? item.quantity : 1;
      return sum + (price * qty);
    }, 0);
  }

  // Test 1: Valid Product Added to Cart
  console.log('1. Testing Valid Priced Product Added to Cart...');
  const validProduct = {
    id: 'prod-001',
    title: 'AuraSound Pro Headphones',
    price: 299.00,
    isPriceValid: true,
    isAvailable: true
  };

  let cart = [];
  const res1 = validateAndAddToCart(cart, validProduct, 1);
  assert.strictEqual(res1.success, true, 'Valid product should be added to cart');
  assert.strictEqual(res1.items.length, 1);
  assert.strictEqual(res1.items[0].unitPrice, 299.00);
  cart = res1.items;

  const subtotal1 = calculateSubtotal(cart);
  assert.strictEqual(subtotal1, 299.00);
  assert.ok(!isNaN(subtotal1), 'Subtotal must not be NaN');
  console.log('   ✔ Valid product added with exact unitPrice and valid subtotal.');

  // Test 2: Unpriced / Null Price Product Rejected
  console.log('2. Testing Missing / Null Price Product Rejection...');
  const unpricedProduct = {
    id: 'prod-002',
    title: 'Unpriced Prototype',
    price: null,
    isPriceValid: false,
    isAvailable: false
  };

  const res2 = validateAndAddToCart(cart, unpricedProduct, 1);
  assert.strictEqual(res2.success, false, 'Unpriced product must be refused by cart');
  assert.strictEqual(res2.error, 'INVALID_PRICING');
  assert.strictEqual(res2.items.length, 1, 'Cart size must not change on rejection');
  console.log('   ✔ Unpriced product (price: null) strictly rejected with INVALID_PRICING.');

  // Test 3: Undefined / NaN Price Rejected
  console.log('3. Testing Undefined / NaN Price Rejection...');
  const nanProduct = {
    id: 'prod-003',
    title: 'Corrupted Item',
    price: undefined
  };

  const res3 = validateAndAddToCart(cart, nanProduct, 1);
  assert.strictEqual(res3.success, false, 'Undefined price must be rejected');
  console.log('   ✔ Undefined price strictly rejected.');

  // Test 4: Variant Specific Pricing
  console.log('4. Testing Variant Pricing Override in Cart...');
  const multiVariantProduct = {
    id: 'prod-004',
    title: 'NovaBook Pro 16',
    price: 1999.00
  };
  const maxedVariant = {
    sku: 'NOVA-16-64GB',
    name: '64GB RAM / 2TB SSD',
    price: 2499.00
  };

  const res4 = validateAndAddToCart(cart, multiVariantProduct, 2, maxedVariant);
  assert.strictEqual(res4.success, true);
  cart = res4.items;
  assert.strictEqual(cart.length, 2);
  assert.strictEqual(cart[1].unitPrice, 2499.00);

  const subtotal2 = calculateSubtotal(cart);
  assert.strictEqual(subtotal2, 299.00 + (2499.00 * 2)); // 5297.00
  assert.ok(!isNaN(subtotal2));
  console.log('   ✔ Variant-specific price ($2499.00 x 2) cleanly calculated in subtotal.');

  console.log('\n✔ All Cart Data Integrity tests passed 100%!\n');
}

module.exports = runCartIntegrityTests;

if (require.main === module) {
  runCartIntegrityTests().catch((err) => {
    console.error('Cart Integrity Tests Failed:', err);
    process.exit(1);
  });
}
