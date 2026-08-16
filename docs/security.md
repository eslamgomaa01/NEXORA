# AuraCommerce Enterprise — Cybersecurity Architecture & Defenses

## 1. Security Posture Overview

Cybersecurity is engineered into every layer of AuraCommerce Enterprise.

```
Incoming Request
      │
      ├── 1. Helmet HTTP Security Headers (CSP, HSTS, Frameguard, NoSniff)
      ├── 2. Strict CORS Origin Whitelisting (credentials: true)
      ├── 3. Sliding-Window Rate Limiters (Global, Auth, Register, Password Reset)
      ├── 4. Input Sanitization (XSS Stripper + NoSQL Injection Operator Purge)
      ├── 5. Zod Schema Validation Pipeline (Strict type coercion & email normalization)
      ├── 6. Memory-Only JWT Authentication & HttpOnly Cookie Refresh Token Rotation
      ├── 7. Role-Based Access Control (RBAC: CUSTOMER, SUPPORT, MANAGER, ADMIN)
      ├── 8. Account Lockout & Brute-Force Defense (PostgreSQL State Machine)
      └── 9. Production Stack Trace Masking & Standardized Error Response
```

---

## 2. Authentication & Credential Defenses (Phase 3)

### A. Argon2id Password Hashing (RFC 9106)
- Plaintext passwords are never stored, logged, or transmitted back in responses.
- Hashed using RFC 9106 Argon2id via `backend/src/security/passwordHasher.js`:
  - **Memory Cost**: 65,536 KiB (64 MB)
  - **Time Cost**: 3 iterations
  - **Parallelism**: 4 threads
- Constant-time verification is enforced to prevent side-channel timing attacks.

### B. Memory-Only Access Token Storage
- Short-lived JWT Access Tokens (15-minute validity) are stored **strictly in frontend memory** (`AuthContext` and module closure in `api.js`).
- Access tokens are **never written to `localStorage` or `sessionStorage`**, eliminating persistent XSS token exfiltration vectors.

### C. HttpOnly Refresh Token Rotation & PostgreSQL Revocation Tracking
- Refresh tokens are transmitted exclusively via secure cookies:
  ```http
  Set-Cookie: refreshToken=<cryptographic_token>; HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth; Max-Age=604800
  ```
- **Rotation on Every Refresh**: Every call to `POST /api/v1/auth/refresh` consumes the old refresh token and issues a new one.
- **Family Revocation on Token Theft**: If an already revoked refresh token is presented, PostgreSQL immediately revokes the entire `family_id` session tree.
- **PostgreSQL SSoT**: All session hashes reside in the PostgreSQL `auth_tokens` table.

### D. CSRF Defense Strategy
- Refresh cookie is configured with `SameSite=Lax` and scoped to `Path=/api/v1/auth`.
- Frontend API client enforces `Content-Type: application/json` on state-changing requests, triggering CORS preflight `OPTIONS` requests from unauthorized origins.
- Access token is decoupled from cookie storage and provided via `Authorization: Bearer <token>` in application memory.

### E. Account Lockout & Anti-Brute-Force
- PostgreSQL tracks `failed_login_attempts` and `locked_until`.
- **Threshold**: 5 consecutive failed login attempts locks the account for 15 minutes.
- Successful authentication resets the counter to 0 and updates `last_login_at`.
- Dedicated sliding-window IP rate limiters guard `/auth/login` (10 req / 15m), `/auth/register` (5 req / hr), and `/auth/forgot-password` (5 req / hr).

### F. User Enumeration Protection
- Authentication failure returns generic: `"Invalid email or password."`
- Password reset requests return generic: `"If an account exists with this email address, password reset instructions have been dispatched."`

---

## 3. Canonical Role-Based Access Control (RBAC)

Canonical roles are strictly defined in uppercase:
- `CUSTOMER`: Default role for storefront shoppers (manage own profile, address book, view own orders).
- `SUPPORT`: Authorized customer support operations.
- `MANAGER`: Operational management and inventory visibility.
- `ADMIN`: Full administrative control across the entire platform.

All administrative routes (`/api/v1/admin/*`) are protected at the Express gateway level by `authorizeRoles('ADMIN', 'MANAGER')`. Frontend route guards serve purely as UX helpers.

---

## 4. Input Sanitization & Anti-Injection

- **XSS Defense**: Recursively purges HTML script tags and javascript URI schemes from all incoming request bodies.
- **NoSQL Injection Defense**: Purges dangerous MongoDB operators (`$ne`, `$gt`, `$where`, `$regex`) from all incoming requests.
- **SQL Injection Defense**: Strictly enforces parameterized queries (`$1, $2`) in PostgreSQL abstraction layer (`PostgresClient.query`).
