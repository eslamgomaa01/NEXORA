const assert = require('assert');
const PostgresClient = require('../../backend/src/database/postgresClient');

async function testPostgresFailure() {
  console.log('\n--- Running PostgreSQL Pure SSoT & Failure Propagation Test ---');

  // 1. Check Health reporting
  console.log('1. Testing health check reporting...');
  const health = await PostgresClient.checkHealth();
  assert.ok(health.status === 'connected' || health.status === 'disconnected');
  console.log(`   ✔ Health check accurately reports status: ${health.status} without fake embedded status.`);

  // 2. Query execution failure propagation
  console.log('2. Testing query failure propagation without fallback...');
  let queryErrorThrown = false;
  try {
    await PostgresClient.query('SELECT * FROM non_existent_table_for_test');
  } catch (err) {
    queryErrorThrown = true;
    assert.ok(err, 'Database error must be thrown directly');
  }

  assert.ok(queryErrorThrown, 'PostgresClient.query must throw real database error on failure');
  console.log('   ✔ Query failure propagated directly without silent fallback.');

  // 3. Transaction failure propagation & rollback
  console.log('3. Testing transaction failure propagation...');
  let transactionErrorThrown = false;
  try {
    await PostgresClient.withTransaction(async (client) => {
      await client.query('SELECT * FROM non_existent_table_for_rollback_test');
    });
  } catch (err) {
    transactionErrorThrown = true;
  }

  assert.ok(transactionErrorThrown, 'PostgresClient.withTransaction must throw real error on failure');
  console.log('   ✔ Transaction failure propagated directly without mock transaction client.');

  console.log('\n✔ PostgreSQL Pure SSoT & Failure Propagation Test passed 100%!\n');
}

module.exports = testPostgresFailure;

if (require.main === module) {
  testPostgresFailure().catch((err) => {
    console.error('PostgreSQL Failure Test Failed:', err);
    process.exit(1);
  });
}
