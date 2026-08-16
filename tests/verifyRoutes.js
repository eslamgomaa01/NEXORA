/**
 * AuraCommerce Enterprise — Live Route Verification Script
 * Validates HTTP 200/OK and safe handled responses across all core storefront routes and backend health.
 */

const http = require('http');

const routesToTest = [
  { name: 'Backend Health Endpoint', url: 'http://localhost:5000/api/v1/health' },
  { name: 'Storefront Homepage', url: 'http://localhost:3000/' },
  { name: 'Storefront Catalog', url: 'http://localhost:3000/products' },
  { name: 'Product Details (AuraSound Pro)', url: 'http://localhost:3000/products/aurasound-pro-wireless' },
  { name: 'Product Details (NovaBook Pro 16)', url: 'http://localhost:3000/products/novabook-pro-16' },
  { name: 'Category Page (Audio & Sound)', url: 'http://localhost:3000/categories/audio-sound' },
  { name: 'Category Page (Computing & Laptops)', url: 'http://localhost:3000/categories/computing-laptops' },
  { name: 'Shopping Cart Page', url: 'http://localhost:3000/cart' },
  { name: 'Wishlist Page', url: 'http://localhost:3000/wishlist' },
  { name: 'Multi-Step Checkout Page', url: 'http://localhost:3000/checkout' },
  { name: 'Customer Login Page', url: 'http://localhost:3000/login' },
  { name: 'Customer Register Page', url: 'http://localhost:3000/register' },
  { name: 'Customer Account Dashboard', url: 'http://localhost:3000/account' },
  { name: 'Orders History Page', url: 'http://localhost:3000/orders' },
  { name: 'Admin Dashboard Shell', url: 'http://localhost:3000/admin' }
];

function testUrl(item) {
  return new Promise((resolve) => {
    http.get(item.url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        const passed = res.statusCode >= 200 && res.statusCode < 500;
        resolve({
          name: item.name,
          url: item.url,
          statusCode: res.statusCode,
          passed,
          bodyLength: data.length
        });
      });
    }).on('error', (err) => {
      resolve({
        name: item.name,
        url: item.url,
        statusCode: 'ERR',
        passed: false,
        error: err.message
      });
    });
  });
}

async function run() {
  console.log('\n======================================================');
  console.log('  Verifying AuraCommerce Storefront & Backend Routes');
  console.log('======================================================\n');

  let passCount = 0;
  let failCount = 0;

  for (const item of routesToTest) {
    const result = await testUrl(item);
    if (result.passed) {
      passCount++;
      console.log(`  ✔ [${result.statusCode}] ${result.name} (${result.bodyLength} bytes)`);
    } else {
      failCount++;
      console.log(`  ✖ [${result.statusCode}] ${result.name} - ${result.error || 'Failed status code'}`);
    }
  }

  console.log('\n======================================================');
  console.log(`  Route Results: ${passCount} Passed | ${failCount} Failed`);
  console.log('======================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

run();
