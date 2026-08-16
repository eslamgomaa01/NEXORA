# NEXORA — Enterprise Digital Commerce Platform

[![Node.js Version](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-339933.svg?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-black.svg?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-61dafb.svg?logo=react&logoColor=black)](https://react.dev/)
[![Express.js](https://img.shields.io/badge/Express-4.21-000000.svg?logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16.0-4169e1.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47a248.svg?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout_%7C_Webhooks-635bff.svg?logo=stripe&logoColor=white)](https://stripe.com/)

---

## 1. Platform Overview

**NEXORA** is a full-stack digital commerce platform engineered for high transaction consistency, real-time inventory integrity, and cybersecurity.

Built with a decoupled architecture, NEXORA combines a **Next.js 15 (App Router)** frontend with an **Express.js API Gateway** powered by an authoritative **dual-database topology**:
* **PostgreSQL 16**: The authoritative transactional System of Record (SSoT) for users, authentication credentials, roles, product pricing authority, pessimistic row-locked inventory, orders, and Stripe payment ledgers.
* **MongoDB 7.0**: The scalable catalog System of Record for hierarchical categories, product specifications, multi-variant media, and user reviews.

---

## 2. System Architecture

```
                                  ┌────────────────────────────────┐
                                  │      Client Applications       │
                                  │  (Web Browser / Mobile Client) │
                                  └───────────────┬────────────────┘
                                                  │
                                                  │ HTTPS / JSON
                                                  ▼
                        ┌────────────────────────────────────────────────────┐
                        │      Next.js 15 (React 19) App Router Storefront   │
                        │      Dual-Theme Design Tokens (Dark & Light Mode)  │
                        └─────────────────────────┬──────────────────────────┘
                                                  │
                                                  │ REST API / JSON / Webhooks
                                                  ▼
                        ┌────────────────────────────────────────────────────┐
                        │            Express.js REST API Gateway             │
                        │  ├── Helmet Security Headers & Strict CORS Policy  │
                        │  ├── Sliding-Window IP & Auth Rate Limiters        │
                        │  ├── Raw-Body Stripe Webhook Signature Check (HMAC)│
                        │  ├── Argon2id Hashing & JWT Token Rotation Engine  │
                        │  ├── Zod Schema Validation Pipeline                │
                        │  └── Centralized Error Handling & Masking          │
                        └─────────────────────────┬──────────────────────────┘
                                                  │
                                   ┌──────────────┴──────────────┐
                                   ▼                             ▼
                    ┌────────────────────────────┐ ┌───────────────────────────┐
                    │     PostgreSQL 16 Engine   │ │     MongoDB 7.0 Engine    │
                    │  (Transactional SSoT)      │ │ (Catalog SSoT)            │
                    │ ────────────────────────── │ │ ───────────────────────── │
                    │ • User Accounts & Roles    │ │ • Product Catalog         │
                    │ • Auth Tokens & Sessions   │ │ • Variants & Specs        │
                    │ • Customer Addresses       │ │ • Hierarchical Categories │
                    │ • Authoritative Price List │ │ • Brand Metadata          │
                    │ • Real-Time Inventory Locks│ │ • High-Resolution Media   │
                    │ • Orders & Line Snapshots  │ │ • Customer Reviews        │
                    │ • Stripe Payments & Ledger │ │ • Transient Wishlists     │
                    └────────────────────────────┘ └───────────────────────────┘
```

---

## 3. Dual-Database Single-Source-of-Truth (SSoT)

Domain responsibilities are strictly separated between relational ACID transactions and document-oriented catalog scalability:

| Data Domain | Authority Database | Consistency Guarantees |
| :--- | :--- | :--- |
| **Users & Credentials** | **PostgreSQL** | Relational integrity, unique email index, Argon2id password hashing |
| **Auth Tokens & Sessions** | **PostgreSQL** | Refresh token rotation, token family tracking, instant revocation |
| **Product Prices** | **PostgreSQL** | Authoritative unit prices; client-side price overrides are strictly rejected |
| **Inventory & Stock** | **PostgreSQL** | Pessimistic row-level locking (`SELECT ... FOR UPDATE`), atomic reservation |
| **Orders & Items** | **PostgreSQL** | ACID transactions, immutable unit price snapshots per line item |
| **Payment Transactions** | **PostgreSQL** | Cryptographic webhook ledger, unique idempotency keys, state separation |
| **Product Catalog & Specs** | **MongoDB** | Dynamic specification attributes, rich HTML/markdown descriptions |
| **Categories & Brands** | **MongoDB** | Hierarchical taxonomy, slug routing, background assets |
| **Reviews & Ratings** | **MongoDB** | User ratings, review comments, aggregations |

---

## 4. Key Features

* **Storefront Experience**:
  * Large editorial hero with flagship product highlight card.
  * Categories Mega Menu with zero-gap hover bridge and keyboard accessibility.
  * 5 canonical product domains: Audio & Sound, Computing & Laptops, Smart Wearables, Visual Displays, Creator Gear.
  * Dedicated standalone grids for Featured Products, New Arrivals, and Flash Deals with discount badges.
  * Interactive Product Quick View modal and variant-synchronized image galleries.
  * Real-time search, multi-facet filtering (category, brand, price range, rating, stock status), and sorting.
* **Commerce & Checkout**:
  * Client-side persistent Shopping Cart with live PostgreSQL stock validation.
  * Saved Wishlist management.
  * Multi-step checkout flow (Shipping details, Shipping method, Order review, Stripe Checkout).
  * Coupon discount calculation with threshold-based free shipping rules.
* **Order Management & Accounts**:
  * Real-time customer order tracking with item snapshots, timeline statuses, and invoices.
  * Customer profile management with multiple saved shipping addresses.
  * Role-aware Admin Operations Console for inventory and order monitoring.
* **Theme System**:
  * Native Dark Mode (`#070b14` canvas, `#0b1120` surface, `#14b8a6` teal accents).
  * Clean Light Mode (`#f8fafc` canvas, `#ffffff` surface, `#0d9488` teal accents).
  * Seamless theme toggling with zero flash of unstyled content.

---

## 5. Security Architecture

1. **Password Hashing**: Industry-standard **Argon2id** key derivation (`memoryCost: 65536`, `timeCost: 3`, `parallelism: 4`) with constant-time verification.
2. **Authentication Flow**: Memory-only short-lived JWT Access Tokens combined with rotated `HttpOnly`, `SameSite=Lax` Refresh Tokens stored in PostgreSQL.
3. **Role-Based Access Control (RBAC)**: Strict role hierarchy (`CUSTOMER`, `SUPPORT`, `MANAGER`, `ADMIN`) enforced via API gateway middleware.
4. **Server-Authoritative Pricing**: Client-submitted prices are discarded; order line items are priced strictly from the PostgreSQL price registry.
5. **Pessimistic Inventory Locking**: Stock is locked via `SELECT ... FOR UPDATE` within PostgreSQL database transactions to prevent overselling.
6. **Webhook Signature Verification**: Raw-body HMAC-SHA256 signature verification for Stripe events with idempotency tracking to prevent replay attacks.
7. **Input Validation & Sanitization**: Comprehensive **Zod** schema validation and XSS parameter sanitization on all endpoints.

---

## 6. Payment Architecture

The payment workflow maintains strict separation between **Order** states and **Payment** states:

```
Customer Checkout ➔ Server Session Creation ➔ Stripe Hosted Checkout ➔ Webhook Notification ➔ HMAC Verification ➔ Database State Transition
```

* **Order Lifecycle**: `PENDING` ➔ `CONFIRMED` ➔ `PROCESSING` ➔ `SHIPPED` ➔ `DELIVERED` (or `CANCELLED`).
* **Payment Lifecycle**: `PENDING` ➔ `PROCESSING` ➔ `PAID` (or `FAILED` / `REFUNDED`).
* **Automatic Stock Recovery**: If a customer cancels checkout or payment fails, reserved inventory is automatically returned to available stock in PostgreSQL.

---

## 7. Project Structure

```
NEXORA/
├── frontend/                     # Next.js 15 App Router Frontend
│   ├── src/
│   │   ├── app/                  # Application Routes (Storefront, Catalog, Cart, Checkout, etc.)
│   │   ├── components/           # Reusable UI Components (Cards, Buttons, Navigation, Modals)
│   │   ├── context/              # React Context Providers (Auth, Cart, Wishlist, Notifications, Theme)
│   │   ├── services/             # API Client Gateway Layer
│   │   ├── styles/               # Global CSS & Design Tokens
│   │   └── utils/                # Formatters, Validation, and Image Helpers
│   ├── public/                   # Static Assets
│   └── package.json
├── backend/                      # Express.js REST API Gateway
│   ├── src/
│   │   ├── config/               # Database Connections & Environment Config
│   │   ├── controllers/          # Request Handlers (Auth, Products, Orders, Payments, Users)
│   │   ├── middleware/           # Auth, RBAC, Rate Limiting, Error Handling
│   │   ├── migrations/           # PostgreSQL Migration Runner & SQL Scripts
│   │   ├── models/               # MongoDB Mongoose Schemas
│   │   ├── services/             # Business Logic Layer (Orders, Payments, Stripe, Inventory)
│   │   └── server.js             # API Gateway Entry Point
│   └── package.json
├── tests/                        # Automated Architectural & API Test Suites
│   ├── testRunner.js             # Master Test Suite Runner
│   ├── verifyRoutes.js           # Route Health & HTTP 200 Verification
│   └── ...
├── .env.example                  # Environment Variables Template
├── .gitignore                    # Git Ignore Rules
└── README.md                     # Platform Documentation
```

---

## 8. Local Development Setup

### Prerequisites
* **Node.js** >= 18.0.0
* **PostgreSQL** >= 15 (Port `5432`)
* **MongoDB** >= 6.0 (Port `27017`)

### 1. Clone Repository
```bash
git clone https://github.com/eslamgomaa01/NEXORA.git
cd NEXORA
```

### 2. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 3. Configure Environment Variables
Copy `.env.example` to configure your environment:
```bash
cp .env.example .env
```
Update your database connection parameters and Stripe API keys as required.

### 4. Start Development Servers
```bash
# Terminal 1: Start Backend API Gateway (Port 5000)
cd backend
npm run dev

# Terminal 2: Start Next.js Storefront (Port 3000)
cd frontend
npm run dev
```

---

## 9. Automated Testing & Verification

Run the master test suite to verify database migrations, auth lifecycles, and commerce integrity:

```bash
# Run 9 backend & architectural test suites
node tests/testRunner.js

# Verify all 15 frontend and API routes return HTTP 200
node tests/verifyRoutes.js

# Validate Next.js production build compilation
cd frontend && npm run build
```

---

## 10. Repository & Links

* **GitHub Repository**: [https://github.com/eslamgomaa01/NEXORA](https://github.com/eslamgomaa01/NEXORA)
* **Author**: [eslamgomaa01](https://github.com/eslamgomaa01)
