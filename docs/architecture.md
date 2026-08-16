# AuraCommerce Enterprise — System Architecture

## 1. Architectural Philosophy

AuraCommerce Enterprise is built with a decoupled, domain-driven full-stack architecture engineered for horizontal scalability, high throughput, and strict financial consistency.

```
[ Next.js 15 App Router Frontend ] (Port 3000)
             │
             │ HTTPS / REST (JSON)
             ▼
[ Express.js REST API Gateway ] (Port 5000)
    ├── Security Pipeline (Helmet, CORS, Rate Limiters, Sanitizers)
    ├── Routing & Validation Layer (Zod Schemas)
    ├── Controller Layer (Request/Response Marshaling)
    └── Service Layer (Business Orchestration)
             │
             ├──► [ PostgreSQL 16 ] (Single Source of Truth: ACID & Transactions)
             │      └── Users, Orders, Order Items, Payments, Inventory Quantities
             │
             └──► [ MongoDB 7 ] (Single Source of Truth: Flexible Document Catalog)
                    └── Product Catalog, Attributes, Reviews, Logs, Notifications
```

---

## 2. Technology Rationale

### Why Next.js (App Router) & React 19?
- **Server Components & Client Interactivity**: Fast initial paint with dynamic client-side hydration for cart, authentication, and stateful widgets.
- **Modern Routing**: Clean file-system routing with nested layouts and dynamic segment routing (`/products/[slug]`).
- **Responsive & Accessible UI**: Structured styling with Tailwind CSS for layout tokens and Bootstrap 5 for standard responsive grid structures without CSS collision.

### Why Node.js & Express.js?
- **High Concurrency & Low Latency**: Asynchronous non-blocking I/O ideal for API gateway orchestration and high-traffic e-commerce storefronts.
- **Layered Architecture**: Strict separation of concerns (`Route -> Controller -> Service -> Database`).

### Why Dual-Database (PostgreSQL + MongoDB)?
- **PostgreSQL**: Implements strict ACID transactional guarantees for financial domains (orders, line items, payments, user accounts, and immutable inventory locks).
- **MongoDB**: Offers dynamic schema flexibility and high-throughput read capabilities for rich catalog attributes, category trees, product reviews, and append-only activity telemetry.

---

## 3. Request Lifecycle

1. **Client Request**: Initiated from Next.js application or mobile client.
2. **Security Gateway**:
   - `Helmet` applies defense-in-depth HTTP security headers (CSP, HSTS, X-Frame-Options).
   - `CORS` validates caller against origin whitelist.
   - `Morgan` logs incoming request method, path, and IP.
   - `Express Rate Limiter` checks client IP against sliding-window limits.
   - `Sanitizer Middleware` purges XSS tags and strips unauthorized NoSQL query operators (`$ne`, `$gt`).
3. **Route & Validation**:
   - Express router directs to appropriate `/api/v1/*` endpoint.
   - Zod schema validator parses and validates `req.body`, `req.query`, and `req.params`.
4. **Controller & Service**:
   - Controller extracts parameters and delegates business logic to Service.
   - Service coordinates transactional queries (Postgres) or document mutations (MongoDB).
5. **Standardized Response**:
   - Outgoing payload formatted via `ApiResponse.success` or caught by `errorHandler` into `ApiResponse.error`.
