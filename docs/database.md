# AuraCommerce Enterprise — Database Strategy & Ownership Model

## 1. Strict Single-Source-of-Truth (SSoT) Architecture

AuraCommerce Enterprise strictly separates data domains between PostgreSQL and MongoDB. No critical business data (prices, inventory counts, payment status, user credentials) is duplicated ambiguously.

| Data Domain | Single Source of Truth | Rationale & Consistency Model |
| :--- | :--- | :--- |
| **Users & Authentication** | **PostgreSQL** | Strict relational integrity, unique email constraints, Argon2id credentials, and canonical roles (`CUSTOMER`, `SUPPORT`, `MANAGER`, `ADMIN`). |
| **Auth Tokens & Sessions** | **PostgreSQL** | Single-use verification/reset tokens, rotated refresh token hashes, and family revocation tracking. |
| **User Addresses** | **PostgreSQL** | Relational mapping to User UUID for billing and shipping destinations with IDOR ownership validation. |
| **Product Prices & Currency** | **PostgreSQL** | Base prices, compare-at prices, variant price tiers, and currency ledgers with strict financial precision (`DECIMAL(10,2)`). |
| **Live Inventory Quantities** | **PostgreSQL** | Live SKU stock tracking, reserved quantities, reorder thresholds, and atomic row-level locks preventing overselling. |
| **Orders & Invoices** | **PostgreSQL** | ACID transactions, immutable historical line item snapshots, financial totals. |
| **Payments & Refunds** | **PostgreSQL** | Immutable audit records of gateway transaction IDs, payment statuses, and currency amounts. |
| **Coupons & Discount Rules** | **PostgreSQL** | Relational redemption tracking, usage counters, and expiration validation. |
| **Product Catalog & Metadata**| **MongoDB** | Rich descriptions, specifications, highlights, badges, SEO metadata, and variant visual attribute maps. *Zero price or stock in MongoDB.* |
| **Category Taxonomies** | **MongoDB** | Hierarchical category trees (ancestor arrays, parent IDs) and faceted filter definitions. |
| **Manufacturer Brands** | **MongoDB** | Brand logos, official websites, and catalog associations. |
| **Customer Reviews & Ratings**| **MongoDB** | High volume document reads, nested star breakdown, helpful votes, and comments. |
| **User Wishlists** | **MongoDB** | Fast, lightweight document store for transient user product bookmarks. |
| **Activity & Audit Logs** | **MongoDB** | High-throughput append-only log with automated TTL index expiration (90 days). |
| **In-App Notifications** | **MongoDB** | Flexible event documents with read/unread statuses and contextual metadata. |

---

## 2. PostgreSQL Relational Identity & Catalog Schema

Located in `backend/src/models/postgres/schema.sql`:

### `users` Table
- `id UUID PRIMARY KEY DEFAULT uuid_generate_v4()`
- `public_id VARCHAR(64) UNIQUE NOT NULL`
- `email VARCHAR(255) UNIQUE NOT NULL`
- `password_hash VARCHAR(255) NOT NULL` (Argon2id RFC 9106 string)
- `first_name VARCHAR(100) NOT NULL`
- `last_name VARCHAR(100) NOT NULL`
- `phone VARCHAR(50)`
- `avatar_url VARCHAR(500)`
- `role VARCHAR(50) DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER', 'ADMIN', 'MANAGER', 'SUPPORT'))`
- `status VARCHAR(50) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'LOCKED', 'DEACTIVATED'))`
- `email_verified BOOLEAN DEFAULT FALSE`
- `email_verified_at TIMESTAMP WITH TIME ZONE`
- `last_login_at TIMESTAMP WITH TIME ZONE`
- `failed_login_attempts INT DEFAULT 0`
- `locked_until TIMESTAMP WITH TIME ZONE`

### `product_prices` Table (Phase 4)
- `id UUID PRIMARY KEY DEFAULT uuid_generate_v4()`
- `product_mongo_id VARCHAR(64) NOT NULL INDEX`
- `variant_sku VARCHAR(100) UNIQUE NOT NULL INDEX`
- `variant_name VARCHAR(255)`
- `price DECIMAL(10, 2) NOT NULL CHECK (price >= 0)`
- `compare_at_price DECIMAL(10, 2) CHECK (compare_at_price >= price)`
- `currency VARCHAR(3) DEFAULT 'USD'`
- `is_base BOOLEAN DEFAULT FALSE`
- `is_active BOOLEAN DEFAULT TRUE`
- `created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()`
- `updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()`

### `inventory` Table (Phase 4)
- `id UUID PRIMARY KEY DEFAULT uuid_generate_v4()`
- `product_mongo_id VARCHAR(64) NOT NULL INDEX`
- `sku VARCHAR(100) UNIQUE NOT NULL INDEX`
- `quantity_available INT NOT NULL DEFAULT 0 CHECK (quantity_available >= 0)`
- `quantity_reserved INT NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0)`
- `reorder_threshold INT NOT NULL DEFAULT 10`
- `unit_cost DECIMAL(10, 2)`
- `created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()`
- `updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()`

---

## 3. MongoDB Catalog Schema (Phase 4)

### `Product` Document Schema
```javascript
{
  title: String,
  slug: { type: String, unique: true },
  shortDescription: String,
  description: String,
  category: {
    id: String,
    name: String,
    slug: String
  },
  brand: {
    id: String,
    name: String,
    slug: String
  },
  images: [{ url: String, alt: String, isPrimary: Boolean }],
  variants: [{
    sku: String,
    name: String,
    attributes: Map of Strings (e.g. color: 'Obsidian Black'),
    images: [{ url: String, alt: String }]
  }],
  specifications: [{ group: String, key: String, value: String }],
  highlights: [String],
  badge: { type: String, enum: ['none', 'sale', 'new', 'bestseller', 'limited'] },
  status: { type: String, enum: ['draft', 'active', 'archived'] },
  seo: { metaTitle: String, metaDescription: String, keywords: [String] }
}
```
*Notice: `price`, `compareAtPrice`, and `stockQuantity` are strictly omitted from MongoDB.*

### `Category` Document Schema
```javascript
{
  name: String,
  slug: { type: String, unique: true },
  description: String,
  parentId: { type: String, default: null },
  ancestors: [{ id: String, name: String, slug: String }],
  image: String,
  icon: String,
  displayOrder: Number,
  isActive: Boolean,
  seo: { metaTitle: String, metaDescription: String }
}
```

### `Brand` Document Schema
```javascript
{
  name: String,
  slug: { type: String, unique: true },
  description: String,
  logo: String,
  website: String,
  isActive: Boolean
}
```

---

## 4. Dual-Database Transaction Safety & Compensating Rollback

When creating a new Product:
1. **Catalog Stage**: Write rich catalog document to MongoDB -> returns `product_mongo_id`.
2. **Financial & Inventory Stage**: Write `product_prices` and `inventory` rows to PostgreSQL inside an ACID transaction (`BEGIN; ... COMMIT;`).
3. **Rollback Safety**: If the PostgreSQL transaction fails (e.g., duplicate SKU, database failure, constraint violation), the catch block executes a **compensating rollback** that deletes the newly created MongoDB catalog document, preventing orphaned catalog rows.
