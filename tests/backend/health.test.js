const assert = require('assert');
const app = require('../../backend/src/app');
const http = require('http');

/**
 * Health Endpoint Architecture Test
 */
async function testHealthEndpoint() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(app);
    server.listen(0, async () => {
      const port = server.address().port;
      
      try {
        const res = await fetch(`http://localhost:${port}/api/v1/health`);
        const body = await res.json();

        // 1. Status Check
        assert.strictEqual(res.status, 200, 'Expected HTTP 200 from /api/v1/health');
        
        // 2. Standard Response Envelope Check
        assert.strictEqual(body.success, true, 'Expected body.success to be true');
        assert.strictEqual(typeof body.message, 'string', 'Expected body.message to be a string');
        assert.ok(body.data, 'Expected body.data to exist');

        // 3. Health Payload Check
        assert.strictEqual(body.data.status, 'healthy');
        assert.ok(body.data.app, 'Expected body.data.app');
        assert.ok(body.data.databases, 'Expected body.data.databases');
        assert.ok(body.data.databases.postgresql, 'Expected PostgreSQL health block');
        assert.ok(body.data.databases.mongodb, 'Expected MongoDB health block');

        // 4. Security Check: No passwords or raw credentials in payload
        const rawJson = JSON.stringify(body);
        assert.strictEqual(rawJson.includes('password'), false, 'Response must NEVER leak database password');
        assert.strictEqual(rawJson.includes('secret'), false, 'Response must NEVER leak secret keys');

        console.log('  \x1b[32m✔\x1b[0m /api/v1/health returns valid schema & secure database status');
        server.close(resolve);
      } catch (err) {
        server.close(() => reject(err));
      }
    });
  });
}

module.exports = testHealthEndpoint;
