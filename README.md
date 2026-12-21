# BuySahi

A modern e-commerce store to browse, search, and buy products: fast, clean, and mobile-friendly. Customers can pay online with **Stripe** or choose **Cash on Delivery (COD)**, and then follow their order with **live order tracking**. Product images are served through **Cloudinary** for fast loading.

**Live demo:** https://ecommerce-site-two-weld.vercel.app

> **Status legend:** ✅ already in the repository, 🛠️ planned / being added.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
6. [Environment Variables](#environment-variables)
7. [Payments: Stripe and Cash on Delivery](#payments-stripe-and-cash-on-delivery)
8. [Order Tracking](#order-tracking)
9. [Images with Cloudinary](#images-with-cloudinary)
10. [Performance: Fast Loading](#performance-fast-loading)
11. [API Reference](#api-reference)
12. [Data Models](#data-models)
13. [Scripts](#scripts)
14. [Deployment](#deployment)
15. [Security Notes](#security-notes)
16. [Roadmap](#roadmap)
17. [Contributing](#contributing)
18. [Author](#author)

---

## Features

### Shopping
- ✅ Browse and search products
- ✅ Responsive, mobile-friendly UI
- ✅ Global state management (Redux Toolkit)
- ✅ Toast notifications for instant feedback
- 🛠️ Product categories, filters and sorting
- 🛠️ Product detail page with image gallery
- 🛠️ Persistent cart and wishlist

### Checkout and payments
- 🛠️ **Stripe** online card payments (Stripe Checkout)
- 🛠️ **Cash on Delivery (COD)** with order confirmation
- 🛠️ Address and phone number form with validation
- 🛠️ Order summary with delivery charges and totals

### Orders
- 🛠️ **Order tracking** with status timeline and tracking ID
- 🛠️ Order history page for each customer
- 🛠️ Order status updates by admin
- 🛠️ COD orders marked as paid when delivered

### Performance and media
- 🛠️ **Cloudinary** image hosting with automatic format and quality
- 🛠️ Lazy loading, code splitting and CDN delivery for fast page loads

---

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | [React.js](https://react.dev/) 19 |
| Styling | [Tailwind CSS](https://tailwindcss.com/) 4, PostCSS, Autoprefixer |
| State management | Redux Toolkit, React Redux |
| HTTP client | Axios |
| Icons | React Icons |
| Notifications | React Toastify |
| Linting | ESLint 9 |
| Hosting | Vercel |
| Backend (planned) | Node.js with Express |
| Database (planned) | MongoDB with Mongoose |
| Payments (planned) | Stripe |
| Images (planned) | Cloudinary |

> **Note:** The repository is currently scaffolded with Next.js 16. The target setup is a plain React.js frontend (for example with Vite) plus a separate Express API, because secret keys for Stripe and Cloudinary must live on a server and never in browser code.

---

## Architecture

```
┌────────────────────┐        HTTPS        ┌──────────────────────┐
│  React.js frontend │  ─────────────────▶ │  Express REST API    │
│  (Vercel)          │  ◀───────────────── │  (Render / Railway)  │
└─────────┬──────────┘                     └───┬─────────┬────────┘
          │                                    │         │
          │ images (CDN)                       │         │ webhooks
          ▼                                    ▼         ▼
   ┌─────────────┐                      ┌───────────┐ ┌────────┐
   │ Cloudinary  │ ◀── signed upload ── │ MongoDB   │ │ Stripe │
   └─────────────┘                      └───────────┘ └────────┘
```

- The frontend never sees secret keys. It only calls your API.
- Stripe sends payment results to the API through a **webhook**, so an order is marked paid even if the customer closes the browser.

---

## Project Structure

Current repository:

```
ecommerce-site/
├── app/                 # Pages, layouts and components
├── public/              # Static assets
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── postcss.config.js
└── package.json
```

Planned layout after adding the backend:

```
buysahi/
├── client/                    # React.js frontend
│   └── src/
│       ├── components/        # Navbar, ProductCard, CartItem, OrderTimeline ...
│       ├── pages/             # Home, Products, Cart, Checkout, Orders, TrackOrder
│       ├── store/             # Redux slices: cart, auth, orders
│       └── utils/             # api.js (Axios), cloudinary.js
└── server/                    # Express API
    ├── models/                # User, Product, Order
    ├── routes/                # products, orders, payments, upload
    ├── controllers/
    ├── middleware/            # auth, error handler
    └── index.js
```

---

## Getting Started

### Prerequisites
- Node.js 18.18 or later (20+ recommended)
- npm
- A MongoDB database (local or MongoDB Atlas)
- Free accounts on [Stripe](https://stripe.com) and [Cloudinary](https://cloudinary.com) (test mode is enough)

### Installation

```bash
git clone https://github.com/hassanali61333/ecommerce-site.git
cd ecommerce-site
npm install
```

### Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Run frontend and API together (after the backend is added)

```bash
# terminal 1: API
cd server && npm install && npm run dev

# terminal 2: frontend
cd client && npm install && npm run dev
```

---

## Environment Variables

Never commit `.env` files. Add them to `.gitignore`.

**Frontend** (`client/.env`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
```

**Backend** (`server/.env`):

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/buysahi
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173

STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## Payments: Stripe and Cash on Delivery

Customers choose one of two payment methods at checkout.

| | Stripe (online) | Cash on Delivery |
|---|---|---|
| Customer pays | At checkout, by card | To the rider, on delivery |
| `paymentMethod` | `stripe` | `cod` |
| Initial `paymentStatus` | `pending`, then `paid` after webhook | `pending` |
| Becomes `paid` when | Stripe webhook confirms payment | Order is marked `delivered` |
| Order created | After the Checkout Session is created | Immediately |

### Stripe flow

1. Install the SDKs:
   ```bash
   # server
   npm install stripe
   # client
   npm install @stripe/stripe-js
   ```
2. The client sends the cart and address to `POST /api/payments/create-checkout-session`.
3. The server creates a pending order, then a Stripe Checkout Session, and returns the session URL.
4. The client redirects the customer to Stripe Checkout.
5. Stripe calls `POST /api/payments/webhook` when payment succeeds. The server verifies the signature and sets the order to `paid`.
6. The customer returns to the success page and sees the order.

Example server code:

```js
import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function createCheckoutSession(req, res) {
  const { items, orderId } = req.body;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: items.map((i) => ({
      quantity: i.qty,
      price_data: {
        currency: "pkr",
        product_data: { name: i.name, images: [i.image] },
        unit_amount: Math.round(i.price * 100),
      },
    })),
    metadata: { orderId },
    success_url: `${process.env.CLIENT_URL}/order-success/${orderId}`,
    cancel_url: `${process.env.CLIENT_URL}/cart`,
  });

  res.json({ url: session.url });
}
```

> Always calculate prices on the **server** from your database. Never trust prices sent by the browser.
>
> Check that your Stripe account supports the currency you want to charge. If PKR is not available for your account, use a supported currency such as USD.

Test locally with the Stripe CLI:

```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
```

Test card: `4242 4242 4242 4242`, any future expiry date, any CVC.

### Cash on Delivery flow

1. Customer picks **Cash on Delivery** and submits name, phone number and address.
2. The client sends `POST /api/orders` with `paymentMethod: "cod"`.
3. The server creates the order with status `placed` and returns the order ID and tracking ID.
4. The customer pays the rider in cash.
5. When the admin marks the order `delivered`, the server also sets `paymentStatus` to `paid`.

Useful COD rules to add: a phone number check, a maximum COD order amount, and a delivery charge.

---

## Order Tracking

Every order gets a unique **tracking ID** (for example `BS-20261221-4821`) and moves through these statuses:

```
placed → confirmed → packed → shipped → out_for_delivery → delivered
                                   └──────────────▶ cancelled
```

- The **Track Order** page takes a tracking ID (and phone number) and shows a vertical timeline with the date and time of every step.
- Each status change is stored in the order's `statusHistory`, so the timeline is accurate.
- Logged-in customers see all their orders on the **My Orders** page.
- The admin updates the status with `PATCH /api/orders/:id/status`.
- Optional later: SMS or email on every status change, and live polling every 30 seconds on the tracking page.

---

## Images with Cloudinary

Cloudinary stores product images and delivers them from a global CDN, resized for each screen.

### Upload (admin)

The server uploads images so the API secret stays private:

```bash
npm install cloudinary multer   # server
```

```js
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const result = await cloudinary.uploader.upload(filePath, {
  folder: "buysahi/products",
});
// save result.secure_url and result.public_id in the Product document
```

### Fast delivery URLs

Add transformations to the image URL:

```
https://res.cloudinary.com/<cloud_name>/image/upload/f_auto,q_auto,w_400,c_fill/buysahi/products/shoe.jpg
```

| Parameter | What it does |
|---|---|
| `f_auto` | Serves WebP or AVIF when the browser supports it |
| `q_auto` | Picks the smallest file size with good quality |
| `w_400` | Resizes to 400 px wide (use `w_800` for detail pages) |
| `c_fill` | Crops to a consistent shape |

Small helper for the frontend:

```js
export const img = (url, w = 400) =>
  url.replace("/upload/", `/upload/f_auto,q_auto,w_${w},c_fill/`);
```

---

## Performance: Fast Loading

- **Cloudinary CDN** with `f_auto,q_auto` and the right width for every card
- **Lazy loading** for images: `<img loading="lazy" width="400" height="400" />`
- **Code splitting** per page with `React.lazy` and `Suspense`
- **Skeleton loaders** while products load
- **Pagination** (or infinite scroll) instead of loading every product
- **Debounced search** (wait about 300 ms after typing) to avoid extra requests
- **Memoization** with `React.memo`, `useMemo` and `useCallback` for product lists
- **Caching** of API responses and gzip/brotli compression on the server
- **MongoDB indexes** on product name, category and order tracking ID
- Check results with Lighthouse and keep Largest Contentful Paint under 2.5 s

```jsx
import { lazy, Suspense } from "react";
const Checkout = lazy(() => import("./pages/Checkout"));

<Suspense fallback={<Spinner />}>
  <Checkout />
</Suspense>
```

---

## API Reference

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | No |
| POST | `/api/auth/login` | Log in, returns a token | No |
| GET | `/api/products` | List products (search, filter, page) | No |
| GET | `/api/products/:id` | Product details | No |
| POST | `/api/products` | Create a product | Admin |
| POST | `/api/upload` | Upload an image to Cloudinary | Admin |
| POST | `/api/orders` | Create an order (COD) | User |
| GET | `/api/orders/mine` | Logged-in user's orders | User |
| GET | `/api/orders/track/:trackingId` | Public tracking lookup | No |
| PATCH | `/api/orders/:id/status` | Update order status | Admin |
| POST | `/api/payments/create-checkout-session` | Start Stripe checkout | User |
| POST | `/api/payments/webhook` | Stripe webhook (raw body) | Stripe |

---

## Data Models

**Product**

```js
{
  name, description, price, category,
  images: [{ url, publicId }],
  stock, createdAt
}
```

**Order**

```js
{
  user, trackingId,
  items: [{ product, name, price, qty, image }],
  shippingAddress: { fullName, phone, address, city },
  paymentMethod: "stripe" | "cod",
  paymentStatus: "pending" | "paid" | "failed",
  status: "placed" | "confirmed" | "packed" | "shipped"
        | "out_for_delivery" | "delivered" | "cancelled",
  statusHistory: [{ status, at, note }],
  itemsTotal, deliveryCharge, totalAmount,
  createdAt
}
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build (current Next.js setup) |
| `npm run lint` | Run ESLint |

---

## Deployment

- **Frontend:** [Vercel](https://vercel.com/). Add the `VITE_*` variables in the project settings.
- **Backend:** Render, Railway or any Node host. Add the server variables there.
- **Database:** MongoDB Atlas.
- **Stripe webhook:** in the Stripe dashboard, add your live API URL plus `/api/payments/webhook`, then copy the new signing secret to `STRIPE_WEBHOOK_SECRET`.
- Set `CLIENT_URL` on the server to your frontend domain so CORS allows it.

---

## Security Notes

- Keep all secret keys (`STRIPE_SECRET_KEY`, `CLOUDINARY_API_SECRET`, `JWT_SECRET`) on the server only.
- Verify the Stripe webhook signature before trusting an event.
- Recalculate totals on the server, never from client data.
- Hash passwords (bcrypt) and protect admin routes with role checks.
- Validate and sanitize all input, and rate-limit login and order routes.
- Limit image uploads by type (JPG, PNG, WebP) and size.

---

## Roadmap

- [ ] Express API with MongoDB
- [ ] User authentication (JWT)
- [ ] Cloudinary image upload and optimized delivery
- [ ] Stripe Checkout and webhook
- [ ] Cash on Delivery
- [ ] Order tracking page and My Orders
- [ ] Admin dashboard (products, orders, status updates)
- [ ] Reviews and ratings
- [ ] SMS or email order notifications
- [ ] Coupons and discounts

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## Author

Hassan Ali: [@hassanali61333](https://github.com/hassanali61333)
