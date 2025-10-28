# Mock E-Com Cart

![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white) ![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white) ![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white) ![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)

A production-grade mock e-commerce cart experience with a polished UI, resilient API, and end-to-end validation. Built to demonstrate full-stack craftsmanship, strong UX, and reliable tooling.

![Products screen](frontend/public/screenshots/products-placeholder.png)
![Checkout screen](frontend/public/screenshots/checkout-placeholder.png)

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript, React Router, TanStack Query, Zustand, Tailwind CSS, shadcn/ui, Vitest + React Testing Library
- **Backend:** Node.js, Express, TypeScript, Prisma ORM, SQLite, Zod, Jest + Supertest
- **Tooling:** ESLint, Prettier, Husky, lint-staged, Prisma seed scripts, Intl currency formatting (INR)

## Features

- Browse a seeded catalog of eight products with responsive layouts (360px, 768px, ≥1280px tested)
- Add, update, and remove cart lines with optimistic, toast-backed feedback and stock enforcement
- Realtime subtotal and line totals in INR with paise-safe math
- Mock checkout form with Zod validation, accessible form states, and generated receipt
- "Your Orders" hub listing every completed mock checkout with itemized details
- Skeleton loaders, empty states, error recovery toasts, and fallback messaging
- Optional persistence via cookie-backed mock user IDs and in-transaction stock decrement

## Project Structure

```
mock-ecom-cart/
├─ backend/         # Express API, Prisma schema, Jest tests
├─ frontend/        # React app, UI components, Vitest tests
├─ README.md
└─ .gitignore
```

### Backend Highlights

- `src/config/env.ts` – Zod-validated configuration with normalized SQLite paths
- `src/routes` – Products, cart, checkout, and orders endpoints with shared async/validation middleware
- `src/services` – Prisma-backed services encapsulating business rules and paise-safe math
- `src/tests` – Supertest suites covering catalog, cart lifecycles, checkout, and order history

### Frontend Highlights

- `src/routes` – Screen-level routes (Products, Cart, Checkout, Orders, Receipt) using data-fetching hooks
- `src/components` – Tailwind + shadcn-inspired components with accessible interactions
- `src/lib` – API client, TanStack Query hooks, optimistic cache helpers, and utilities
- `src/__tests__` – Vitest component/integration tests with mocked APIs

## API Reference

Base URL: `http://localhost:5000`

### GET `/api/products`

Returns all products.

```bash
curl http://localhost:5000/api/products
```

### GET `/api/cart`

Fetch current cart for the cookie-backed user.

```bash
curl -H "Cookie: x-user-id=demo" http://localhost:5000/api/cart
```

### POST `/api/cart`

Add or update a cart line (qty enforced between 1 and stock).

```bash
curl -X POST http://localhost:5000/api/cart \
  -H "Content-Type: application/json" \
  -H "Cookie: x-user-id=demo" \
  -d '{ "productId": "p1", "qty": 2 }'
```

### DELETE `/api/cart/:productId`

```bash
curl -X DELETE http://localhost:5000/api/cart/<productId> \
  -H "Cookie: x-user-id=demo"
```

### POST `/api/checkout`

Validates stock, creates a mock order, decrements inventory, and clears the cart.

```bash
curl -X POST http://localhost:5000/api/checkout \
  -H "Content-Type: application/json" \
  -H "Cookie: x-user-id=demo" \
  -d '{
        "cartItems": [{ "productId": "p1", "qty": 2 }],
        "customer": { "name": "Akash", "email": "a@example.com" }
      }'
```

Response example:

```json
{
  "orderId": "RECEIPT-7C2KQ4",
  "total": 299800,
  "items": [
    {
      "productId": "p1",
      "name": "Classic Sneakers",
      "qty": 2,
      "unitPrice": 149900,
      "lineTotal": 299800
    }
  ],
  "customer": { "name": "Akash", "email": "a@example.com" },
  "timestamp": "2025-10-28T11:30:00.000Z"
}
```

### GET `/api/orders`

Returns the cookie-scoped mock user's orders, including itemized lines.

```bash
curl -H "Cookie: x-user-id=demo" http://localhost:5000/api/orders
```

Response example:

```json
[
  {
    "orderCode": "RECEIPT-7C2KQ4",
    "total": 299800,
    "createdAt": "2025-10-28T11:30:00.000Z",
    "customer": { "name": "Akash", "email": "a@example.com" },
    "items": [
      {
        "productId": "p1",
        "name": "Classic Sneakers",
        "qty": 2,
        "unitPrice": 149900,
        "lineTotal": 299800
      }
    ]
  }
]
```

## Getting Started

```bash
# clone
git clone <REPO_URL> mock-ecom-cart
cd mock-ecom-cart

# backend
cd backend
cp .env.example .env
# `CORS_ORIGIN` applies to production; dev mode allows all origins for easy LAN testing
npm i
npx prisma migrate dev --name init
npm run seed
npm run dev  # server at http://localhost:5000

# frontend (new terminal)
cd ../frontend
cp .env.example .env
npm i
npm run dev  # app at http://localhost:5173 (and your LAN IP for mobile)
# Vite proxies `/api/*` to the backend, so mobile devices only need port 5173 opened

# To preview on a phone/tablet on the same Wi-Fi:
# 1. Run `npm run dev` above (Vite binds to 0.0.0.0 via `vite.config.ts`)
# 2. Find your machine's LAN IP (e.g., `ipconfig` on Windows, `ifconfig` on macOS/Linux)
# 3. Open `http://<LAN-IP>:5173` in the mobile browser while both devices share the network
# 4. Allow the firewall prompt so the dev server is reachable
# 5. If you previously set `VITE_API_BASE_URL`, it now auto-rewrites `localhost` to your current LAN IP
# 6. Older mobile browsers without `crypto.randomUUID` are now supported; simply refresh after restarting the servers
```

## Testing & Quality

```bash
# backend
cd backend
npm run lint
npm test

# frontend
cd ../frontend
npm run lint
npm test
```

Pre-commit hooks (Husky + lint-staged) enforce ESLint + Prettier formatting for both packages.

## Demo Video

- **Video:** https://drive.google.com/file/d/12rAsD8C_Y0CFZbU7_xiOLXQTYHri226P/view?usp=sharing
  1. Load the products grid, highlight skeletons transitioning into real cards.
  2. Add two different items to the cart, pointing out the live badge count.
  3. Open the cart, increase quantity, remove an item, and call out the recalculated subtotal.
  4. Proceed to checkout, enter name/email, submit, and show the receipt with totals.
  5. Jump to the "Your Orders" page to show saved receipts.
  6. Briefly display `npm test` results for backend and frontend (already recorded).
  7. End by previewing the repository structure in the IDE.

## Design Decisions & Trade-offs

- **Optimistic cart updates:** Chosen for responsive UX; guarded by server invalidation to avoid drift.
- **SQLite via Prisma:** Lightweight local storage with typed client and easy seeding; migration cadence left to developer via CLI.
- **Tailwind + shadcn patterns:** Provides rapid iteration while keeping utility classes manageable through reusable components.
- **Mock user identity:** Simplifies persistence without introducing authentication complexity; cookie utilities isolate this concern.
- **Order history storage:** Checkout writes order lines and customer info, enabling the dedicated "Your Orders" page without re-running cart logic.

## Roadmap


1. Persist completed orders and expose `/api/orders` with history per user.
2. Introduce authentication and profile management.
3. Integrate payment stubs and address management for richer checkout.
4. Add CI pipelines (GitHub Actions) for linting, testing, and deploy previews.

## License

Distributed under the MIT License. See `LICENSE` (add if publishing) for details.

## Screen short
<img width="1355" height="626" alt="home page" src="https://github.com/user-attachments/assets/93826f0b-00c1-4773-abf8-89a95908c765" />
<img width="1355" height="625" alt="cart page" src="https://github.com/user-attachments/assets/da8a674c-e3c0-4d00-a03c-a01d32f54d6f" />
<img width="1347" height="633" alt="oder page" src="https://github.com/user-attachments/assets/b416eb09-c524-4bed-bfd8-178ccc5a0d7a" />
