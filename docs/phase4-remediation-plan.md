# AuraCommerce Enterprise — Phase 4 Strict Remediation Plan

## 1. Executive Context & Objectives

A strict read-only audit of Phase 4 identified three concrete architectural and compliance failures:
1. **PostgreSQL Runtime Fallback (`embeddedStore.js`)**: An in-memory/JSON store fallback in `postgresClient.js` bypasses PostgreSQL when offline, violating Phase 3's strict Single Source of Truth (SSoT) mandate.
2. **Storefront Mock Catalog Usage**: Multiple frontend pages (`page.jsx`, `products/page.jsx`, `categories/[slug]/page.jsx`, `Navbar.jsx`, `MegaMenu.jsx`) import and render static mock data (`mockProducts`, `mockCategories`, `mockBrands`) instead of querying the live REST APIs.
3. **AVIF Test Coverage Gap**: AVIF upload logic is implemented in `fileUploader.js`, but lacks automated acceptance and rejection test cases in the test suite.

---

## 2. Remediation Strategy & Scope Boundaries

### Strict Scope Constraints:
- **No Phase 5 functionality**: Do NOT implement Elasticsearch, vector search, complex faceted filtering, recommendation algorithms, checkout, or cart persistence.
- **Zero Mock Runtime Data**: Production storefront code must have 0 runtime imports of `mockProducts`, `mockCategories`, `mockBrands`.
- **PostgreSQL Absolute SSoT**: If PostgreSQL is offline, endpoints must fail fast and safely. No silent fallback to in-memory/embedded data.

---

## 3. Exact Architectural & Code Changes

### A. PostgreSQL SSoT & `embeddedStore` Removal
1. **`backend/src/database/postgresClient.js`**:
   - Remove `const embeddedStore = require('./embeddedStore')`.
   - In `PostgresClient.query()`: Remove catch blocks that route to `embeddedStore.query()`. Log query failures and propagate database errors directly.
   - In `PostgresClient.withTransaction()`: Remove catch blocks that instantiate `mockClient` backed by `embeddedStore`. Propagate transaction errors directly.
   - In `PostgresClient.checkHealth()`: Report `status: 'disconnected'` when `pool.query('SELECT 1')` fails.
2. **Remove Unused Files**:
   - Delete `backend/src/database/embeddedStore.js`.
   - Delete `backend/data/dev_postgres_store.json`.
   - Repository-wide search to ensure zero remaining references in production code.

### B. Frontend Live REST API Integration
1. **API Contracts Discovered**:
   - `GET /api/v1/products?page=1&limit=20&categorySlug=...&brandSlug=...&search=...` -> `{ success: true, data: { products: [...] }, meta: { total, pages, page, limit } }`
   - `GET /api/v1/products/featured?limit=8` -> `{ success: true, data: { products: [...] } }`
   - `GET /api/v1/products/:slug` -> `{ success: true, data: { product: { ... } } }`
   - `GET /api/v1/categories` -> `{ success: true, data: { categories: [...] } }`
   - `GET /api/v1/categories/:slug` -> `{ success: true, data: { category: { ... } } }`
   - `GET /api/v1/brands` -> `{ success: true, data: { brands: [...] } }`
2. **`frontend/src/app/page.jsx` (Home Page)**:
   - Remove imports of `mockProducts`, `mockCategories`, `mockBrands`, `getFeaturedProducts`, `getBestSellerProducts`, `getNewArrivalProducts`.
   - Use `useEffect` with `ApiService.products.getFeatured()`, `ApiService.products.list()`, `ApiService.categories.list()`, `ApiService.brands.list()`.
   - Render live catalog data with loading skeletons and empty states.
3. **`frontend/src/app/products/page.jsx` (Catalog Page)**:
   - Remove imports of `mockProducts`, `mockCategories`, `mockBrands`.
   - Integrate `ApiService.products.list({ page, limit, categorySlug, brandSlug, search, sort })` dynamically when filter states or search params change.
   - Fetch real categories from `ApiService.categories.list()` for filter counts and badges.
   - Fetch real brands from `ApiService.brands.list()` for brand filters.
4. **`frontend/src/app/categories/[slug]/page.jsx` (Category Page)**:
   - Server Component: Fetch real category via `ApiService.categories.getBySlug(slug)` and products via `ApiService.products.list({ categorySlug: slug, limit: 20 })`.
   - Fetch sibling categories via `ApiService.categories.list()` for "Explore Other Categories".
   - Trigger `notFound()` if category slug does not exist.
5. **`frontend/src/app/products/[slug]/page.jsx` (Product Details)**:
   - Keep live `GET /api/v1/products/:slug` fetch. Remove mock fallback on network failure (render Next.js `notFound()` or error banner).
   - Fetch real related products via `ApiService.products.list({ limit: 4 })` instead of mock `getRelatedProducts()`.
6. **`frontend/src/components/layout/Navbar.jsx` & `MegaMenu.jsx`**:
   - Replace static mock category/product imports with live data from `ApiService.categories.list()`.

### C. AVIF Upload Security Automated Test Coverage
In `tests/backend/products.test.js` & `tests/testRunner.js`:
1. Test valid AVIF buffer signature (`ftypavif` / `ftypavis` box) returns `'image/avif'`.
2. Test valid `.avif` file upload through `processAndSaveFile()` creates disk asset and returns `mimeType: 'image/avif'`.
3. Test invalid/malformed AVIF header is rejected with `ValidationError`.
4. Test executable payload with `.avif` extension is rejected with `ValidationError`.
5. Test MIME mismatch (e.g. JPEG binary renamed to `.avif` or AVIF binary renamed to `.jpg`) is rejected with `ValidationError`.

### D. PostgreSQL Failure & Degraded State Test
Create `tests/backend/postgresFailure.test.js`:
1. Temporarily point PostgreSQL client / pool to an unreachable port/mock failing query.
2. Assert `PostgresClient.query()` immediately rejects with database connection error (does NOT return mock rows).
3. Assert `PostgresClient.withTransaction()` immediately rejects (does NOT return mock client).
4. Assert `PostgresClient.checkHealth()` returns `status: 'disconnected'`.
5. Restore healthy connection.

---

## 4. Exact Files to Modify / Create / Delete

| Action | File Path | Rationale |
| :--- | :--- | :--- |
| **MODIFY** | `backend/src/database/postgresClient.js` | Remove all runtime embedded fallback branches & accurate health reporting |
| **DELETE** | `backend/src/database/embeddedStore.js` | Completely eliminate in-memory relational fallback |
| **DELETE** | `backend/data/dev_postgres_store.json` | Remove dev in-memory state file |
| **MODIFY** | `frontend/src/app/page.jsx` | Replace mock imports with live API calls (`products.getFeatured`, `categories.list`) |
| **MODIFY** | `frontend/src/app/products/page.jsx` | Replace mock filtering with dynamic `products.list` API query |
| **MODIFY** | `frontend/src/app/categories/[slug]/page.jsx` | Replace mock functions with server-side live category and product fetches |
| **MODIFY** | `frontend/src/app/products/[slug]/page.jsx` | Remove mock fallback; fetch live related products |
| **MODIFY** | `frontend/src/components/layout/Navbar.jsx` | Fetch real categories for navigation menu |
| **MODIFY** | `frontend/src/components/navigation/MegaMenu.jsx` | Fetch real categories for mega menu |
| **MODIFY** | `tests/backend/products.test.js` | Add AVIF magic number, upload acceptance, and rejection test cases |
| **NEW** | `tests/backend/postgresFailure.test.js` | Automated test proving PostgreSQL failure causes fast, safe error without embedded fallback |
| **MODIFY** | `tests/testRunner.js` | Include postgresFailure test and AVIF test suites |
| **MODIFY** | `docs/database.md` | Update database documentation to reflect pure PostgreSQL SSoT |

---

## 5. Verification Plan

1. **Repository Search Verification**:
   - `Select-String "embeddedStore"` across codebase must yield 0 results.
   - `Select-String "mockProducts|mockCategories|mockBrands"` across `frontend/src/app` must yield 0 results.
2. **Automated Test Suites**:
   - Run `node tests/testRunner.js` ensuring 100% pass across all suites including AVIF acceptance and PostgreSQL failure tests.
3. **Frontend Production Build**:
   - Run `npm.cmd run build` in `frontend/` ensuring clean compilation in Next.js 15.
4. **Live Storefront Route Verification**:
   - Run `node tests/verifyRoutes.js` ensuring all 15 routes return HTTP 200 with live backend data.
5. **Phase 1-3 Integrity**:
   - Verify Argon2id auth, JWT rotation, cookie security, and RBAC routes remain 100% functional.
