const assert = require('assert');
const app = require('../../backend/src/app');
const http = require('http');

/**
 * Centralized Error Handling & 404 Route Test
 */
async function testErrorHandling() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(app);
    server.listen(0, async () => {
      const port = server.address().port;
      
      try {
        // 1. Test 404 handler
        const res404 = await fetch(`http://localhost:${port}/api/v1/non-existent-endpoint`);
        const body404 = await res404.json();

        assert.strictEqual(res404.status, 404);
        assert.strictEqual(body404.success, false);
        assert.strictEqual(body404.errorCode, 'ROUTE_NOT_FOUND');
        assert.ok(body404.message.includes('/api/v1/non-existent-endpoint'));

        // 2. Test Validation Error handling (POST /api/v1/auth/register with empty body)
        const resVal = await fetch(`http://localhost:${port}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        const bodyVal = await resVal.json();

        assert.strictEqual(resVal.status, 422);
        assert.strictEqual(bodyVal.success, false);
        assert.strictEqual(bodyVal.errorCode, 'VALIDATION_ERROR');
        assert.ok(Array.isArray(bodyVal.details), 'Expected validation error details array');

        // 3. Test Unauthorized handler (GET /api/v1/users/some-id without token)
        const resAuth = await fetch(`http://localhost:${port}/api/v1/users/test-id`);
        const bodyAuth = await resAuth.json();

        assert.strictEqual(resAuth.status, 401);
        assert.strictEqual(bodyAuth.success, false);
        assert.strictEqual(bodyAuth.errorCode, 'UNAUTHORIZED');

        console.log('  \x1b[32m✔\x1b[0m Error middleware, validation errors, and 404 handler validated');
        server.close(resolve);
      } catch (err) {
        server.close(() => reject(err));
      }
    });
  });
}

module.exports = testErrorHandling;
