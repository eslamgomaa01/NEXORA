# AuraCommerce Enterprise — Local Development & Contribution Guide

## 1. Prerequisites

- **Node.js**: `v18.0.0+` (Tested on Node `v24+`)
- **NPM**: `v9.0.0+` (Tested on npm `11+`)
- **PostgreSQL**: `v14+` (Optional for Phase 1 architectural validation; mocked/graceful fallback enabled)
- **MongoDB**: `v6+` (Optional for Phase 1 architectural validation; mocked/graceful fallback enabled)

---

## 2. Installation & Quickstart

### Step 1: Clone Repository & Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root
cd ..
```

### Step 2: Configure Environment Variables
Copy `.env.example` to root or respective folders:
```bash
cp .env.example .env
```

### Step 3: Run Both Services Concurrently
```bash
# Starts Express backend (port 5000) and Next.js frontend (port 3000)
npm run dev
```

---

## 3. Available NPM Scripts

| Command | Working Directory | Description |
| :--- | :--- | :--- |
| `npm run dev` | Root | Runs backend and frontend concurrently |
| `npm run dev:backend` | Root | Starts Express server with hot-reload support |
| `npm run dev:frontend` | Root | Starts Next.js dev server on port 3000 |
| `npm run build` | Root | Builds both frontend bundle and backend verification |
| `npm run test` | Root | Executes Phase 1 architectural test runner |
| `npm run lint` | Root | Lints frontend JSX/CSS and backend modules |

---

## 4. Coding Standards

- **Modern JavaScript**: ES6+ modules, `const`/`let`, arrow functions, async/await, optional chaining, nullish coalescing.
- **Backend Architecture**: Enforce `Route -> Controller -> Service -> Database/Model`. Never place raw database queries in route handlers.
- **Frontend Architecture**: Reusable UI components in `src/components/`, isolated Tailwind tokens, and zero CSS class collisions with Bootstrap grid.
- **Zero Secrets**: Never commit real API keys, passwords, or connection strings.
