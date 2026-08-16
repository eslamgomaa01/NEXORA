const assert = require('assert');
const fs = require('fs');
const path = require('path');
const MigrationRunner = require('../../backend/src/database/migrationRunner');

/**
 * Migration Engine & Checksum Integrity Test Suite
 */
async function runMigrationTests() {
  console.log('\n--- Running Database Migration & Checksum Integrity Tests ---');

  // Test 1: Checksum Computation
  console.log('1. Testing SHA-256 Checksum generation on migration files...');
  const sampleSql = '-- Sample migration\nCREATE TABLE test_table (id INT);';
  const checksum1 = MigrationRunner.computeChecksum(sampleSql);
  const checksum2 = MigrationRunner.computeChecksum(sampleSql);
  const alteredChecksum = MigrationRunner.computeChecksum(sampleSql + '\n-- Alteration');

  assert.strictEqual(typeof checksum1, 'string', 'Checksum must be a string');
  assert.strictEqual(checksum1.length, 64, 'SHA-256 hash must be exactly 64 hex characters');
  assert.strictEqual(checksum1, checksum2, 'Identical content must produce identical checksum');
  assert.notStrictEqual(checksum1, alteredChecksum, 'Modified content must produce different checksum');
  console.log('   ✔ Checksum generation deterministic and sensitive to content changes.');

  // Test 2: Migration Files on Disk
  console.log('2. Testing Migration Directory and File Ordering...');
  const migrationsDir = MigrationRunner.MIGRATIONS_DIR;
  assert.ok(fs.existsSync(migrationsDir), 'Migrations directory must exist');

  const files = fs.readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  assert.ok(files.length >= 2, 'Must have at least 001 and 002 migrations');
  assert.strictEqual(files[0], '001_initial_core_schema.sql', 'First migration must be 001_initial_core_schema.sql');
  assert.strictEqual(files[1], '002_commerce_pricing_inventory.sql', 'Second migration must be 002_commerce_pricing_inventory.sql');

  // Verify Phase 4 Scope Boundary: Migration 002 must NOT contain Phase 5 tables
  const mig002Content = fs.readFileSync(path.join(migrationsDir, files[1]), 'utf8');
  assert.ok(mig002Content.includes('CREATE TABLE IF NOT EXISTS product_prices'), 'Must create product_prices table');
  assert.ok(mig002Content.includes('CREATE TABLE IF NOT EXISTS inventory'), 'Must create inventory table');
  assert.ok(!mig002Content.includes('CREATE TABLE IF NOT EXISTS orders'), 'Migration 002 must NOT create orders table (Phase 5+)');
  assert.ok(!mig002Content.includes('CREATE TABLE IF NOT EXISTS coupons'), 'Migration 002 must NOT create coupons table (Phase 5+)');
  assert.ok(!mig002Content.includes('CREATE TABLE IF NOT EXISTS payments'), 'Migration 002 must NOT create payments table (Phase 5+)');
  console.log('   ✔ Phase 4 migration ordering and strict scope boundary verified.');

  console.log('\n✔ All Database Migration Engine tests passed!\n');
}

module.exports = runMigrationTests;

if (require.main === module) {
  runMigrationTests().catch((err) => {
    console.error('Migration Tests Failed:', err);
    process.exit(1);
  });
}
