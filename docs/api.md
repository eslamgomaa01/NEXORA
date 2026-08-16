# AuraCommerce Enterprise — REST API Reference (v1)

## 1. Base URL & Versioning

All API requests are versioned under the `/api/v1` namespace:
```
http://localhost:5000/api/v1
```

---

## 2. Standard Response Envelopes

### Successful Response Format (HTTP 200 / 201)
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "meta": { ... }
}
```

### Error Response Format (HTTP 4xx / 5xx)
```json
{
  "success": false,
  "message": "Human readable error description",
  "errorCode": "MACHINE_READABLE_ERROR_CODE",
  "details": [ ... ]
}
```

---

## 3. Endpoints Directory

### Authentication Endpoints (`/api/v1/auth`)

| Method | Endpoint | Description | Auth Required | Rate Limit |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register new customer account (Argon2id + PG) | Public | 5 / hr |
| `POST` | `/api/v1/auth/login` | Authenticate credentials & set HttpOnly refresh cookie | Public | 10 / 15m |
| `POST` | `/api/v1/auth/refresh` | Rotate HttpOnly refresh cookie & issue access token | Public (Cookie) | 100 / 15m |
| `POST` | `/api/v1/auth/logout` | Revoke refresh session & clear cookie | Optional Auth | 100 / 15m |
| `GET`  | `/api/v1/auth/me` | Retrieve authenticated profile | Bearer Token | 100 / 15m |
| `POST` | `/api/v1/auth/verify-email` | Verify customer email via single-use token | Public | 100 / 15m |
| `POST` | `/api/v1/auth/forgot-password` | Request password reset token (Enum-safe) | Public | 5 / hr |
| `POST` | `/api/v1/auth/reset-password` | Reset password via single-use token | Public | 5 / hr |
| `POST` | `/api/v1/auth/change-password` | Change authenticated user password | Bearer Token | 10 / 15m |

### User Profile & Address Book Endpoints (`/api/v1/users`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET`   | `/api/v1/users/me` | Get full current user profile | Bearer Token |
| `PATCH` | `/api/v1/users/me` | Update profile (firstName, lastName, phone, avatar) | Bearer Token |
| `GET`   | `/api/v1/users/me/addresses` | List all saved addresses for current user | Bearer Token |
| `POST`  | `/api/v1/users/me/addresses` | Create a new address | Bearer Token |
| `PATCH` | `/api/v1/users/me/addresses/:id` | Update existing address (IDOR protected) | Bearer Token |
| `DELETE`| `/api/v1/users/me/addresses/:id` | Soft-delete / remove address | Bearer Token |
| `POST`  | `/api/v1/users/me/addresses/:id/default` | Set address as default shipping address | Bearer Token |

### Products & Catalog Endpoints (`/api/v1/products`)

> **Architectural Note (SSoT)**: Public product endpoints fetch catalog details from MongoDB and automatically merge live, authoritative prices and inventory quantities from PostgreSQL.

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET`   | `/api/v1/products` | Paginated product list with search, category, brand filters & live PG prices | Public |
| `GET`   | `/api/v1/products/featured` | Top featured products with real-time stock and prices | Public |
| `GET`   | `/api/v1/products/:slug` | Full product details with all variant prices, stock, specs, and reviews | Public |
| `POST`  | `/api/v1/products` | Create product across MongoDB (catalog) & PostgreSQL (prices/inventory) | `ADMIN`, `MANAGER` |
| `PATCH` | `/api/v1/products/:id` | Update product catalog details and pricing | `ADMIN`, `MANAGER` |
| `DELETE`| `/api/v1/products/:id` | Archive product in MongoDB and deactivate pricing in PostgreSQL | `ADMIN` |

### Categories Endpoints (`/api/v1/categories`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET`   | `/api/v1/categories` | List hierarchical category tree with subcategories & product counts | Public |
| `GET`   | `/api/v1/categories/:slug` | Get category details with ancestors and subcategories | Public |
| `POST`  | `/api/v1/categories` | Create new category / subcategory | `ADMIN`, `MANAGER` |
| `PATCH` | `/api/v1/categories/:id` | Update category metadata, banner, or hierarchy | `ADMIN`, `MANAGER` |
| `DELETE`| `/api/v1/categories/:id` | Delete category | `ADMIN`, `MANAGER` |

### Brands Endpoints (`/api/v1/brands`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET`   | `/api/v1/brands` | List all active manufacturer brands | Public |
| `GET`   | `/api/v1/brands/:slug` | Get brand details | Public |
| `POST`  | `/api/v1/brands` | Create new brand | `ADMIN`, `MANAGER` |
| `PATCH` | `/api/v1/brands/:id` | Update brand details | `ADMIN`, `MANAGER` |
| `DELETE`| `/api/v1/brands/:id` | Delete brand | `ADMIN`, `MANAGER` |

### Secure File & Image Uploads (`/api/v1/uploads`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/uploads/image` | Upload single image (memory buffer, magic-number inspection, sanitized UUID) | `ADMIN`, `MANAGER` |
| `POST` | `/api/v1/uploads/images` | Batch upload up to 10 images | `ADMIN`, `MANAGER` |

### Admin Dashboard & Auditing (`/api/v1/admin`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/dashboard-stats` | Aggregated user, order, revenue, and product counts | `ADMIN`, `MANAGER` |
| `GET` | `/api/v1/admin/users` | List paginated users with role filtering and account statuses | `ADMIN`, `MANAGER` |
| `GET` | `/api/v1/admin/audit-logs` | Retrieve chronological security audit logs | `ADMIN` |
