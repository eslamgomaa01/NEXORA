# AuraCommerce Enterprise — Database & Component Dependency Map

## 1. System-Wide Architectural Overview

AuraCommerce Enterprise utilizes a strict Dual-Database Single Source of Truth (SSoT) architecture:
- **PostgreSQL**: Authoritative transactional, relational, security, identity, live pricing, and inventory ledger.
- **MongoDB**: Authoritative document catalog, media assets, rich descriptions, category taxonomy, and brand directory.

---

## 2. End-to-End Dependency & Data Flow Matrix

| Subsystem / Entity | MongoDB Collection | PostgreSQL Table | Backend Service | Backend Controller | REST API Endpoint | Frontend API Client | Consuming Frontend Component / Page |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Users & Identity** | *None* (Zero identity data in Mongo) | `users` | `AuthService` / `UserEntity` | `AuthController` / `UserController` | `POST /api/v1/auth/register`<br>`POST /api/v1/auth/login`<br>`GET /api/v1/auth/me`<br>`PATCH /api/v1/users/me` | `ApiService.auth.register`<br>`ApiService.auth.login`<br>`ApiService.auth.getMe`<br>`ApiService.users.updateProfile` | `RegisterPage` (`/register`)<br>`LoginPage` (`/login`)<br>`AccountPage` (`/account`)<br>`Navbar` (`/`) |
| **Auth Sessions & Tokens** | *None* | `auth_tokens` | `AuthService` / `TokenService` / `AuthTokenEntity` | `AuthController` | `POST /api/v1/auth/refresh`<br>`POST /api/v1/auth/logout`<br>`POST /api/v1/auth/change-password` | `ApiService.auth.refresh`<br>`ApiService.auth.logout`<br>`ApiService.auth.changePassword` | `AuthContext` (Token Interceptor & Startup Probe)<br>`AccountPage` (Security Tab) |
| **RBAC Roles & Permissions** | *None* | `roles`<br>`permissions`<br>`user_roles` | `AuthService` / `UserEntity` | `AuthController` / `requireRole` middleware | Enforced across all `/api/v1/admin/*` and protected routes | `useAuth().user.role` | `AdminDashboard` (`/admin`)<br>`Navbar` (Admin Portal link) |
| **User Addresses** | *None* | `addresses` | `AddressEntity` | `UserController` | `GET /api/v1/users/me/addresses`<br>`POST /api/v1/users/me/addresses`<br>`PATCH /api/v1/users/me/addresses/:id`<br>`DELETE /api/v1/users/me/addresses/:id` | `ApiService.users.getAddresses`<br>`ApiService.users.createAddress`<br>`ApiService.users.updateAddress`<br>`ApiService.users.deleteAddress` | `AccountPage` (Addresses Tab)<br>`CheckoutPage` (`/checkout`) |
| **Categories Taxonomy** | `categories` | *None* | `CategoriesService` | `CategoryController` | `GET /api/v1/categories`<br>`GET /api/v1/categories/:slug`<br>`POST /api/v1/categories` (Admin) | `ApiService.categories.list`<br>`ApiService.categories.getBySlug` | `HomePage` (`/`)<br>`ProductsPage` (`/products`)<br>`CategoryPage` (`/categories/[slug]`)<br>`Navbar` & `MegaMenu` |
| **Brands Directory** | `brands` | *None* | `BrandsService` | `BrandController` | `GET /api/v1/brands`<br>`GET /api/v1/brands/:slug`<br>`POST /api/v1/brands` (Admin) | `ApiService.brands.list`<br>`ApiService.brands.getBySlug` | `HomePage` (Brand Showcase)<br>`ProductsPage` (Brand Filter Sidebar) |
| **Product Catalog (Content)** | `products` | *None* | `ProductsService` | `ProductController` | `GET /api/v1/products`<br>`GET /api/v1/products/:slug`<br>`GET /api/v1/products/featured` | `ApiService.products.list`<br>`ApiService.products.getBySlug`<br>`ApiService.products.getFeatured` | `HomePage`<br>`ProductsPage`<br>`ProductDetailPage`<br>`CategoryPage` |
| **Product Variants (Visual)** | `products.variants` | *None* | `ProductsService` | `ProductController` | `GET /api/v1/products/:slug` | `ApiService.products.getBySlug` | `ProductDetailPage` (`/products/[slug]`)<br>`QuickViewModal` |
| **Product Prices** | *None* (Zero price fields in Mongo) | `product_prices` (Linked via `product_mongo_id` & `variant_sku`) | `ProductsService` / `ProductPriceEntity` | `ProductController` | Hydrated into Canonical Product DTO | `ApiService.products.list`<br>`ApiService.products.getBySlug` | `ProductCard`<br>`ProductDetailInteractive`<br>`CartContext`<br>`WishlistContext` |
| **Orders & Invoices** | *None* | `orders` (UUID PK, order_number UNIQUE, financial totals, status) | `OrdersService` / `OrderEntity` | `OrderController` | `POST /api/v1/orders`<br>`GET /api/v1/orders`<br>`GET /api/v1/orders/:id`<br>`GET /api/v1/admin/orders` | `ApiService.orders.create`<br>`ApiService.orders.list`<br>`ApiService.orders.getById`<br>`ApiService.admin.getOrders` | `CheckoutPage` (`/checkout`)<br>`OrdersPage` (`/orders`)<br>`AdminDashboard` (`/admin`) |
| **Order Items (Snapshots)** | *None* | `order_items` (Immutable product snapshot: title, unit_price, SKU, line_total) | `OrdersService` / `OrderItemEntity` | `OrderController` | Hydrated in order responses | `ApiService.orders.list`<br>`ApiService.orders.getById` | `OrdersPage` (`/orders`)<br>`CheckoutPage` (Confirmation) |

---

## 3. Cross-Database Entity Relationship Model

```
 ┌────────────────────────────────────────────────────────┐
 │                   MongoDB: `products`                  │
 │ • _id: ObjectId("6601a...c")                           │
 │ • slug: "aurasound-pro-wireless"                       │
 │ • title, shortDescription, description, category, brand│
 │ • images: [{ url, alt, isPrimary, order }]             │
 │ • variants: [                                          │
 │     { _id: ObjectId("6601a...1"), sku: "AURA-SND-BLK" },│
 │     { _id: ObjectId("6601a...2"), sku: "AURA-SND-SLV" } │
 │   ]                                                    │
 └───────────────────────────┬────────────────────────────┘
                             │ Linked by:
                             │ 1. product_mongo_id = String(Product._id)
                             │ 2. variant_sku / sku = Variant.sku
                             ▼
 ┌────────────────────────────────────────────────────────┐
 │              PostgreSQL: `product_prices`              │
 │ • id: UUID (PK)                                        │
 │ • product_mongo_id: VARCHAR(50) (Indexed)              │
 │ • variant_sku: VARCHAR(100) (UNIQUE INDEX)             │
 │ • price: DECIMAL(12,2) NOT NULL CHECK (price >= 0)     │
 │ • compare_at_price: DECIMAL(12,2) CHECK (>= 0)         │
 │ • currency: VARCHAR(10) DEFAULT 'USD'                  │
 │ • is_base: BOOLEAN, is_active: BOOLEAN                 │
 └───────────────────────────┬────────────────────────────┘
                             │ 1-to-1 SKU mapping
                             ▼
 ┌────────────────────────────────────────────────────────┐
 │                PostgreSQL: `inventory`                 │
 │ • id: UUID (PK)                                        │
 │ • product_mongo_id: VARCHAR(50) (Indexed)              │
 │ • sku: VARCHAR(100) (UNIQUE INDEX)                     │
 │ • quantity_available: INT NOT NULL CHECK (>= 0)        │
 │ • quantity_reserved: INT NOT NULL CHECK (>= 0)         │
 │ • reorder_threshold: INT DEFAULT 10                   │
 └───────────────────────────┬────────────────────────────┘
                             │ Deducted on checkout
                             ▼
 ┌────────────────────────────────────────────────────────┐
 │                 PostgreSQL: `orders`                   │
 │ • id: UUID (PK)                                        │
 │ • order_number: VARCHAR(64) UNIQUE (ORD-2026-XXXXXX)   │
 │ • user_id: UUID REFERENCES users(id)                   │
 │ • subtotal, shipping_fee, tax_amount, total (DECIMAL)  │
 │ • status: 'PENDING'|'CONFIRMED'|'PROCESSING'|...       │
 │ • shipping_address: JSONB snapshot                     │
 └───────────────────────────┬────────────────────────────┘
                             │ 1-to-Many
                             ▼
 ┌────────────────────────────────────────────────────────┐
 │              PostgreSQL: `order_items`                 │
 │ • id: UUID (PK), order_id: UUID REFERENCES orders(id)  │
 │ • variant_sku: VARCHAR(100)                            │
 │ • product_title: VARCHAR(255) (Historical snapshot)    │
 │ • unit_price: DECIMAL(12,2) (Authoritative snapshot)   │
 │ • quantity: INT, line_total: DECIMAL(12,2)             │
 └────────────────────────────────────────────────────────┘
```

---

## 4. Single Authoritative Migration Pipeline

```
[Server Startup (backend/src/server.js)]
                  │
                  ▼
   [DatabaseManager.init() (backend/src/database/index.js)]
                  │
                  ▼
 [MigrationRunner.run() (backend/src/database/migrationRunner.js)]
                  │
                  ├── 1. Acquire PostgreSQL Advisory Lock: `pg_advisory_xact_lock(987654321)`
                  │
                  ├── 2. Ensure tracking table `schema_migrations` exists
                  │
                  ├── 3. Read & compute SHA-256 checksum of each migration file:
                  │      • 001_initial_core_schema.sql (Users, Auth Tokens, Roles, Addresses)
                  │      • 002_commerce_pricing_inventory.sql (Product Prices, Inventory)
                  │      • 003_orders_and_checkout.sql (Orders, Order Items Snapshots)
                  │
                  ├── 4. Verify checksums of already-applied migrations (Halt on mismatch)
                  │
                  ├── 5. Execute unapplied migrations within ACID transactions (`BEGIN ... COMMIT`)
                  │
                  └── 6. Release advisory lock & proceed to idempotent Seeder
```
