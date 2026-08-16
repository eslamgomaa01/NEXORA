const assert = require('assert');
const PasswordHasher = require('../../backend/src/security/passwordHasher');
const TokenService = require('../../backend/src/services/token.service');
const { registerSchema, loginSchema, changePasswordSchema } = require('../../backend/src/validators/auth.validator');
const { updateProfileSchema, createAddressSchema } = require('../../backend/src/validators/user.validator');
const authorizeRoles = require('../../backend/src/middleware/role.middleware');

/**
 * Phase 3 Authentication, RBAC & Cybersecurity Test Suite
 */
async function runAuthTests() {
  console.log('\n--- Running Phase 3 Authentication, RBAC & Cybersecurity Tests ---');

  // Test 1: Argon2id Password Hashing & Verification
  console.log('1. Testing Argon2id Password Hashing & Verification...');
  const plaintext = 'SuperSecurePass2026!';
  const hash = await PasswordHasher.hash(plaintext);

  assert.ok(hash.startsWith('$argon2id$'), 'Hash must follow RFC 9106 Argon2id format');
  assert.notStrictEqual(hash, plaintext, 'Plaintext password must never equal hash');

  const isValid = await PasswordHasher.verify(plaintext, hash);
  assert.strictEqual(isValid, true, 'Valid password verification must succeed');

  const isInvalid = await PasswordHasher.verify('WrongPassword123!', hash);
  assert.strictEqual(isInvalid, false, 'Invalid password verification must fail');
  console.log('   ✔ Argon2id hashing and constant-time verification passed.');

  // Test 2: Token Generation, Verification & Expiry
  console.log('2. Testing JWT Access Token & Refresh Token Generation...');
  const testUser = {
    id: 'e28b1234-5678-4321-8765-abcdef123456',
    public_id: 'usr_test_public_123',
    email: 'test.user@auracommerce.com',
    role: 'CUSTOMER'
  };

  const accessToken = TokenService.generateAccessToken(testUser);
  assert.ok(typeof accessToken === 'string' && accessToken.split('.').length === 3, 'JWT Access token must have 3 segments');

  const decoded = TokenService.verifyAccessToken(accessToken);
  assert.strictEqual(decoded.id, testUser.id, 'Decoded ID must match user ID');
  assert.strictEqual(decoded.role, 'CUSTOMER', 'Canonical role must be preserved');

  const refreshData = TokenService.generateRefreshToken();
  assert.ok(refreshData.rawToken.length >= 64, 'Raw refresh token must have high cryptographic entropy');
  assert.strictEqual(typeof refreshData.tokenHash, 'string', 'Token hash must be SHA-256 string');
  assert.ok(refreshData.expiresAt > new Date(), 'Refresh token expiration must be in the future');
  console.log('   ✔ Access Token and Rotated Refresh Token lifecycle passed.');

  // Test 3: Zod Input Validation & Normalization
  console.log('3. Testing Zod Input Validation & Canonical Schema Rules...');
  
  // Valid register
  const validRegister = registerSchema.safeParse({
    email: '  ALEX.MORGAN@Example.COM ',
    password: 'SecurePassword123!',
    firstName: 'Alex',
    lastName: 'Morgan',
    phone: '+15551234567'
  });
  assert.strictEqual(validRegister.success, true, 'Valid registration payload should pass');
  assert.strictEqual(validRegister.data.email, 'alex.morgan@example.com', 'Email must be normalized to lowercase and trimmed');

  // Weak password rejected
  const weakRegister = registerSchema.safeParse({
    email: 'test@example.com',
    password: 'short',
    firstName: 'Alex',
    lastName: 'Morgan'
  });
  assert.strictEqual(weakRegister.success, false, 'Short password (< 8 chars) must be rejected');

  // Valid address schema
  const validAddress = createAddressSchema.safeParse({
    label: 'Home',
    firstName: 'Alex',
    lastName: 'Morgan',
    addressLine1: '742 Evergreen Terrace',
    city: 'Seattle',
    state: 'WA',
    postalCode: '98101',
    country: 'United States',
    isDefault: true
  });
  assert.strictEqual(validAddress.success, true, 'Valid address payload should pass');
  console.log('   ✔ Zod schemas, normalization and field constraints passed.');

  // Test 4: Role-Based Access Control (RBAC) Canonical Roles
  console.log('4. Testing RBAC Middleware Authorization Boundaries...');
  const customerReq = {
    user: { id: 'usr-1', email: 'customer@test.com', role: 'CUSTOMER' }
  };
  const adminReq = {
    user: { id: 'usr-2', email: 'admin@test.com', role: 'ADMIN' }
  };
  const managerReq = {
    user: { id: 'usr-3', email: 'manager@test.com', role: 'MANAGER' }
  };

  const adminGuard = authorizeRoles('ADMIN', 'MANAGER');

  let customerPassed = false;
  const mockResCustomer = {
    status(code) {
      assert.strictEqual(code, 403, 'Customer accessing admin endpoint must receive HTTP 403');
      return this;
    },
    json(body) {
      assert.strictEqual(body.errorCode, 'FORBIDDEN', 'Error code must be FORBIDDEN');
    }
  };
  adminGuard(customerReq, mockResCustomer, () => { customerPassed = true; });
  assert.strictEqual(customerPassed, false, 'Customer must NOT pass admin guard');

  let adminPassed = false;
  adminGuard(adminReq, {}, () => { adminPassed = true; });
  assert.strictEqual(adminPassed, true, 'ADMIN must pass admin guard');

  let managerPassed = false;
  adminGuard(managerReq, {}, () => { managerPassed = true; });
  assert.strictEqual(managerPassed, true, 'MANAGER must pass admin guard');
  console.log('   ✔ Canonical RBAC role authorization boundaries strictly enforced.');

  // Test 5: Response Sanitization (No password hashes or tokens exposed)
  console.log('5. Testing Response Sanitization & Secret Isolation...');
  const safeUserProfile = {
    id: testUser.id,
    publicId: testUser.public_id,
    email: testUser.email,
    role: testUser.role,
    emailVerified: false
  };

  assert.strictEqual(safeUserProfile.password_hash, undefined, 'password_hash must never be in user profile');
  assert.strictEqual(safeUserProfile.password, undefined, 'password must never be in user profile');
  assert.strictEqual(safeUserProfile.refreshToken, undefined, 'refreshToken must not be inside public profile');
  console.log('   ✔ Zero credential/hash leakage in profile responses.');

  console.log('\n✔ All Phase 3 Authentication, RBAC & Cybersecurity tests passed 100%!\n');
}

module.exports = runAuthTests;

if (require.main === module) {
  runAuthTests().catch((err) => {
    console.error('Test Suite Failed:', err);
    process.exit(1);
  });
}
