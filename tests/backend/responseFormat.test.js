const assert = require('assert');
const app = require('../../backend/src/app');
const http = require('http');

/**
 * Standard API Response Format Test
 */
async function testResponseFormat() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(app);
    server.listen(0, async () => {
      const port = server.address().port;
      
      try {
        // 1. Test Ping endpoint (Success contract)
        const res = await fetch(`http://localhost:${port}/api/v1/health/ping`);
        const body = await res.json();

        assert.strictEqual(res.status, 200);
        assert.strictEqual(body.success, true);
        assert.strictEqual(body.message, 'pong');
        assert.ok(body.data.timestamp);

        // 2. Test Root API Info (Root success envelope)
        const rootRes = await fetch(`http://localhost:${port}/`);
        const rootBody = await rootRes.json();
        assert.strictEqual(rootRes.status, 200);
        assert.strictEqual(rootBody.success, true);
        assert.ok(rootBody.data.version);

        // 3. Test Categories route group (Standard catalog success or safe database failure envelope)
        const catRes = await fetch(`http://localhost:${port}/api/v1/categories`);
        const catBody = await catRes.json();
        if (catRes.status === 200) {
          assert.strictEqual(catBody.success, true);
          assert.ok(Array.isArray(catBody.data.categories));
        } else {
          // Degraded database state: Must return structured standard error envelope
          assert.strictEqual(catBody.success, false);
          assert.ok(catBody.message, 'Must contain standard error message');
          assert.ok(catBody.errorCode, 'Must contain standard errorCode');
        }

        console.log('  \x1b[32m✔\x1b[0m Standard ApiResponse contract verified across endpoints');
        server.close(resolve);
      } catch (err) {
        server.close(() => reject(err));
      }
    });
  });
}

module.exports = testResponseFormat;
