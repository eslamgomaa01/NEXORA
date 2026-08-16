/**
 * AuraCommerce Enterprise - Master Automated Test Suite Runner
 */
const testHealthEndpoint = require('./backend/health.test');
const testResponseFormat = require('./backend/responseFormat.test');
const testErrorHandling = require('./backend/errorHandling.test');
const testAuthAndRBAC = require('./backend/auth.test');
const runProductsTests = require('./backend/products.test');
const testPostgresFailure = require('./backend/postgresFailure.test');
const testMigrations = require('./backend/migrations.test');
const testCartIntegrity = require('./backend/cartIntegrity.test');
const testPayments = require('./backend/payments.test');

async function runTests() {
  console.log('\n==================================================');
  console.log('  Running AuraCommerce Enterprise Test Suite');
  console.log('==================================================\n');

  let passed = 0;
  let failed = 0;

  const tests = [
    { name: 'Database Migrations & Checksum Engine', fn: testMigrations },
    { name: 'Health Endpoint & Database Probes', fn: testHealthEndpoint },
    { name: 'Standard API Response Contracts', fn: testResponseFormat },
    { name: 'Centralized Error Handling & Validation', fn: testErrorHandling },
    { name: 'Authentication, RBAC & Cybersecurity', fn: testAuthAndRBAC },
    { name: 'Products, Categories, Variants & AVIF Upload Security', fn: runProductsTests },
    { name: 'Cart Data Integrity & Pricing Gate', fn: testCartIntegrity },
    { name: 'Stripe Payments, Webhooks & Idempotency', fn: testPayments },
    { name: 'PostgreSQL Pure SSoT Failure & Degraded State', fn: testPostgresFailure }
  ];

  for (const test of tests) {
    try {
      console.log(`\x1b[36mRunning:\x1b[0m ${test.name}...`);
      await test.fn();
      passed++;
    } catch (err) {
      console.error(`  \x1b[31m✖ Failed:\x1b[0m ${test.name}`);
      console.error(err);
      failed++;
    }
  }

  console.log('\n==================================================');
  console.log(`  Test Results: \x1b[32m${passed} Passed\x1b[0m | \x1b[${failed > 0 ? '31' : '32'}m${failed} Failed\x1b[0m`);
  console.log('==================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
