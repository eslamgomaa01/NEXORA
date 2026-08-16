# AuraCommerce Enterprise — Stabilization & Database Architecture Rebuild Plan (Revised)

## 1. Executive Summary & Forensic Findings

Following an exhaustive read-only audit of the codebase across frontend, backend, PostgreSQL relational layers, MongoDB document models, authentication flows, and catalog pipelines, this document outlines the exact architectural remediation required to restore complete stability, database integrity, reliable authentication, and flawless storefront presentation without regressions.

---

## 2. Strict Phase 4 Scope Boundary

To eliminate architectural overreach and maintain a clean sprint boundary:
- **INCLUDED**:
  - PostgreSQL Core Identity tables (`users`, `auth_tokens`, `roles`, `permissions`, `role_permissions`, `user_roles`, `addresses`).
  - PostgreSQL Commerce State tables (`product_prices`, `inventory`).
  - Cross-database mapping between MongoDB `_id` and PostgreSQL `product_mongo_id` / `sku`.
  - Hardened, versioned migration engine (`migrationRunner.js` with SHA-256 checksums, advisory locks, transactions).
  - Clean Mongoose models (`Product`, `Category`, `Brand`) with zero in-memory/JSON fallbacks.
  - End-to-end authentication, session restoration, and canonical DTO rendering.
- **EXCLUDED (Phase 5+ Deferred)**:
  - `coupons`, `orders`, `order_items`, `payments`, `shipments`, checkout financial transactions, and vector search.

---

## 3. Single Schema Authority

**`backend/src/database/migrations/` is the SOLE, EXCLUSIVE schema authority for PostgreSQL.**
- Unversioned `schema.sql` is formally deprecated and removed from all initialization paths.
- All schema initialization and changes happen deterministically through versioned migrations tracked in the `schema_migrations` table.
- Existing environments are migrated safely using `IF NOT EXISTS` constructs within transactional migration files.

---

## 4. Hardened Database Migration Engine

`backend/src/database/migrationRunner.js` implements:
1. **Migration Tracking Table**:
   ```sql
   CREATE TABLE IF NOT EXISTS schema_migrations (
       version VARCHAR(64) PRIMARY KEY,
       name VARCHAR(255) NOT NULL,
       checksum VARCHAR(64) NOT NULL,
       applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );
   ```
2. **Concurrency & Locking**:
   - Acquires PostgreSQL advisory lock (`SELECT pg_advisory_xact_lock(987654321)`) during migration execution to prevent race conditions during clustered or concurrent container startup.
3. **Checksum Verification**:
   - Computes SHA-256 of migration file contents. If an already-applied migration has a modified checksum, migration runner **halts server startup immediately** with a fatal error to prevent silent schema tampering.
4. **Transaction Per Migration**:
   - Each unapplied migration runs inside `BEGIN ... COMMIT`. If any statement fails, it immediately rolls back and terminates the process with a non-zero exit code.

### Phase 4 Authoritative Migrations:
- **`001_initial_core_schema.sql`**:
  - `users`, `auth_tokens`, `roles`, `permissions`, `role_permissions`, `user_roles`, `addresses`.
- **`002_commerce_pricing_inventory.sql`**:
  - `product_prices`, `inventory`.
  - CHECK constraints: `price >= 0`, `compare_at_price IS NULL OR compare_at_price >= 0`, `quantity_available >= 0`, `quantity_reserved >= 0`, `quantity_reserved <= quantity_available + quantity_reserved`.
  - UNIQUE constraints: `variant_sku` in `product_prices`, `sku` in `inventory`.

---

## 5. Cross-Database Relationship & Identity Model

```
┌────────────────────────────────────────────────────────────────────────┐
│                        MONGODB CATALOG SSoT                            │
│                                                                        │
│   Product Document:                                                    │
│   • _id: ObjectId("66...01")                                           │
│   • slug: "aurasound-pro-wireless" (Unique Index)                      │
│   • title, shortDescription, description, category, brand, images      │
│   • variants: [                                                        │
│       { _id: ObjectId("66...10"), sku: "AURA-SND-BLK", name: "Black" },│
│       { _id: ObjectId("66...11"), sku: "AURA-SND-SLV", name: "Silver" }│
│     ]                                                                  │
│   • specifications, highlights, badge, ratings                         │
│   • ZERO price, compareAtPrice, or stockQuantity fields                │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Cross-DB Link:
                                    │ product_mongo_id = String(Product._id)
                                    │ variant_sku / sku = Variant.sku
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      POSTGRESQL FINANCIAL SSoT                         │
│                                                                        │
│   product_prices Table:                                                │
│   • id: UUID (PK)                                                      │
│   • product_mongo_id: VARCHAR(50) (Indexed)                            │
│   • variant_sku: VARCHAR(100) (UNIQUE INDEX, e.g. "AURA-SND-BLK")      │
│   • price: DECIMAL(12,2) NOT NULL CHECK (price >= 0)                   │
│   • compare_at_price: DECIMAL(12,2) CHECK (>= 0)                       │
│   • currency: VARCHAR(10) DEFAULT 'USD'                                │
│   • is_base: BOOLEAN, is_active: BOOLEAN                               │
│                                                                        │
│   inventory Table:                                                     │
│   • id: UUID (PK)                                                      │
│   • product_mongo_id: VARCHAR(50) (Indexed)                            │
│   • sku: VARCHAR(100) (UNIQUE INDEX, e.g. "AURA-SND-BLK")              │
│   • quantity_available: INT NOT NULL CHECK (>= 0)                      │
│   • quantity_reserved: INT NOT NULL CHECK (>= 0)                       │
│   • reorder_threshold: INT DEFAULT 10                                  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Canonical Product DTO Contract

The backend hydration pipeline (`ProductsService`) returns **ONE canonical Product DTO**. The frontend and all sub-components consume strictly this contract with zero legacy mock fallbacks.

```typescript
interface CanonicalProductDTO {
  id: string;                      // MongoDB ObjectId string
  slug: string;                    // Unique SEO slug
  title: string;                   // Product title
  shortDescription: string;        // Brief synopsis
  description: string;             // Full markdown/HTML description
  category: {
    id?: string;
    name: string;
    slug: string;
  };
  brand: {
    id?: string;
    name: string;
    slug: string;
  };
  images: Array<{
    url: string;
    alt: string;
    isPrimary: boolean;
    order: number;
  }>;
  badge: 'none' | 'new' | 'featured' | 'sale' | 'bestseller' | 'limited';
  featured: boolean;
  status: 'draft' | 'active' | 'archived';
  ratings: {
    average: number;               // 0.0 - 5.0
    count: number;                 // Total review count
  };
  // Authoritative PostgreSQL Financial & Inventory Fields
  price: number | null;            // Authoritative base price. NULL if unpriced (data error)
  compareAtPrice: number | null;   // Authoritative strike-through price
  currency: string;                // e.g. "USD"
  stockQuantity: number;           // Total available units across all variants
  quantityAvailable: number;       // Base/total available
  quantityReserved: number;        // Base/total reserved
  isAvailable: boolean;            // True ONLY if price !== null && stockQuantity > 0
  isPriceValid: boolean;           // True if price !== null && price >= 0
  variants: Array<{
    id: string;                    // MongoDB Variant ObjectId string
    sku: string;                   // Authoritative Sellable SKU (matches PG variant_sku)
    name: string;                  // e.g. "Obsidian Black / 1TB"
    attributes: Record<string, string>; // e.g. { color: "Black", storage: "1TB" }
    images: Array<{ url: string; alt: string }>;
    price: number | null;          // Authoritative variant price from PG
    compareAtPrice: number | null; // Authoritative variant compare-at price from PG
    currency: string;
    stockQuantity: number;         // quantity_available for this specific SKU
    quantityAvailable: number;
    quantityReserved: number;
    isAvailable: boolean;          // True ONLY if price !== null && quantityAvailable > 0
    isPriceValid: boolean;
  }>;
  specifications: Array<{
    group: string;
    key: string;
    value: string;
  }>;
  highlights: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
```

### Strict Elimination of Legacy Fallback Rules:
- **FORBIDDEN**: `price ?? basePrice`, `variant?.price ?? product.price ?? product.basePrice ?? 0`.
- **FORBIDDEN**: Converting missing prices to `$0.00`.
- **RULE**: If `price === null` or `!isPriceValid`, the product/variant is marked `isAvailable = false`. The UI displays `"Pricing Unavailable"` and disables the Add to Cart button.
- **CART RULE**: `CartContext` verifies `typeof item.unitPrice === 'number' && !isNaN(item.unitPrice) && item.unitPrice > 0`. If invalid, `addToCart` rejects with an explicit error alert.

---

## 7. Application-Level Consistency & Compensating Actions

MongoDB and PostgreSQL do not participate in a single distributed ACID 2PC transaction. The coordinator (`ProductsService`) executes the following Saga workflow:

```
[Validate Incoming Payload with Zod]
                  │
                  ▼
      [Step 1: Write MongoDB Doc] ──(Fail)──► [Abort & Throw 422/409]
                  │
                  ▼
   [Step 2: PostgreSQL ACID Write] ──(Fail)──► [Compensating Action: Delete MongoDB Doc]
   (product_prices + inventory)                         │
                  │                                     ├─(Success)─► [Throw DatabaseError]
                  │(Success)                            │
                  ▼                                     └─(Fail)────► [Log CRITICAL Alert:
       [Return Canonical DTO]                                          'MANUAL_RECONCILIATION_REQUIRED']
```

### Failure Scenarios & Mitigations:
1. **MongoDB Succeeds / PostgreSQL Fails**: Compensating action deletes MongoDB document by `_id`. Tested by automated rollback test.
2. **PostgreSQL Succeeds / Response Interrupted**: MongoDB and PostgreSQL records are committed and consistent. Re-querying returns canonical DTO.
3. **Compensating Rollback Fails (Network Timeout)**: Logs structured critical alert: `[CRITICAL_CONSISTENCY_FAILURE] MongoDB orphan ${mongoId} requires manual reconciliation`.
4. **Duplicate SKU**: PostgreSQL `variant_sku` unique constraint rejects within ACID transaction, triggering compensating rollback.
5. **Duplicate Slug**: MongoDB unique index on `slug` rejects on Step 1, fast-failing before touching PostgreSQL.

---

## 8. Authentication & Registration Forensic Repair

### End-to-End Registration Pipeline:
1. **Frontend Form (`frontend/src/app/register/page.jsx`)**:
   - `First Name *`: Required, trimmed.
   - `Last Name *`: Required, marked with asterisk, validated on submit.
   - `Email Address *`: Required, normalized lowercase.
   - `Password *`: Minimum 8 chars, strength meter.
   - `Confirm Password *`: Equality check.
   - `Agree Terms *`: Checkbox validation.
2. **Zod Validator (`backend/src/validators/auth.validator.js`)**:
   - `firstName`: `z.string().trim().min(1).max(100)`
   - `lastName`: `z.string().trim().min(1).max(100)`
   - `email`: `z.string().trim().toLowerCase().email().max(255)`
   - `password`: `z.string().min(8).max(100)`
   - `phone`: `z.string().max(50).optional().nullable()`
3. **Database Insertion & Security**:
   - Queries `SELECT id FROM users WHERE email = $1` (indexed).
   - Hashes password using Argon2id (`memoryCost: 65536`, `timeCost: 3`, `parallelism: 4`).
   - Inserts into `users` table with canonical role `CUSTOMER` and status `ACTIVE`.
   - Creates refresh token in `auth_tokens` table.
   - Issues 15m memory-only JWT access token in JSON body + 7-day HttpOnly cookie (`SameSite=lax`, `Path=/api/v1/auth`).
   - Frontend stores access token in memory variable and immediately initializes user session.

---

## 9. Automated Testing & Verification Plan

### Test Suites to Run (`node tests/testRunner.js`):
1. **`tests/backend/migrations.test.js` [NEW]**:
   - Proves migration runner is idempotent.
   - Proves migration runner detects modified checksums and halts.
   - Proves advisory locks prevent duplicate execution.
2. **`tests/backend/auth.test.js`**:
   - Proves registration succeeds against PostgreSQL with Argon2id hash.
   - Proves duplicate email rejects with HTTP 409.
   - Proves login succeeds and issues memory access token + HttpOnly cookie.
   - Proves password change revokes refresh token families.
3. **`tests/backend/products.test.js`**:
   - Proves backend returns Canonical Product DTO.
   - Proves MongoDB document contains 0 prices/stocks.
   - Proves PostgreSQL owns authoritative pricing and inventory per SKU.
   - Proves dual-database compensating rollback deletes MongoDB doc on PG failure.
   - Proves AVIF image inspection (`ftypavif`/`ftypavis`) and rejection of spoofed scripts.
4. **`tests/backend/cartIntegrity.test.js` [NEW]**:
   - Proves Cart refuses items with missing/invalid price.
   - Proves Cart subtotal never produces `$NaN`.
5. **`tests/backend/postgresFailure.test.js`**:
   - Proves PostgreSQL outage fast-fails with native database error and zero in-memory fallback.
6. **`tests/verifyRoutes.js`**:
   - Proves all 15 storefront and backend routes respond without crashes.
