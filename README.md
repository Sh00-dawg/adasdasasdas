# nyx.software

A production-ready software ecommerce store built with Next.js 14, Supabase, Stripe, and Resend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | Supabase (Postgres) |
| Auth | Supabase Auth |
| Payments | Stripe (PaymentIntents) |
| Email | Resend (React Email) |
| Styling | Tailwind CSS |
| Hosting | Vercel (recommended) |

---

## Features

- 🛍️ **Product store** — dark-themed product cards with features, pricing, badges
- 💳 **Stripe checkout** — real card payments via Stripe Elements (PCI compliant)
- 🔑 **License keys** — auto-generated `NYX-XXXX-XXXX-XXXX` keys on payment
- 📧 **Transactional email** — license delivery + receipt via Resend (React Email templates)
- ⭐ **Review system** — post-purchase star ratings, linked to verified orders
- 📊 **Dev dashboard** — revenue, views, orders, abandoned carts, reviews
- 🔒 **Supabase Auth** — secure developer login for dashboard
- 📈 **Analytics** — page view tracking, abandoned checkout logging

---

## Setup Guide

### 1. Clone & Install

```bash
git clone <your-repo>
cd nyx
npm install
cp .env.local.example .env.local
```

### 2. Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and paste + run the contents of `supabase/schema.sql`
3. Go to **Settings → API** and copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (under "service_role")
4. Create your admin user: **Authentication → Users → Add user**

### 3. Stripe

1. Create account at [stripe.com](https://stripe.com)
2. Go to **Developers → API Keys** and copy your publishable and secret keys
3. Create products & prices in the Stripe dashboard:
   - Create a **Product** for each software (FlowForge Pro, DataVault, ShieldSync)
   - Under each product, create a **One-time price** matching the amounts in `supabase/schema.sql`
   - Copy each **Price ID** (starts with `price_`) and update the `stripe_price_id` values in `schema.sql`
4. Set up the **webhook**:
   ```bash
   # Install Stripe CLI
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copy the webhook signing secret (`whsec_...`) to `STRIPE_WEBHOOK_SECRET`
   
   For production, add the webhook endpoint in the Stripe dashboard pointing to:
   `https://yourdomain.com/api/webhooks/stripe`
   
   Events to listen for:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`

### 4. Resend

1. Create account at [resend.com](https://resend.com)
2. Add and verify your sending domain
3. Create an API key and copy it to `RESEND_API_KEY`
4. Update `RESEND_FROM_EMAIL` with your verified sender address

### 5. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`

---

## Deploying to Vercel

```bash
npm install -g vercel
vercel
```

Add all environment variables from `.env.local` in the Vercel dashboard under **Settings → Environment Variables**.

Add your production webhook URL in Stripe:
`https://your-vercel-url.vercel.app/api/webhooks/stripe`

---

## Project Structure

```
nyx/
├── app/
│   ├── page.tsx                    # Store homepage
│   ├── checkout/page.tsx           # Checkout page
│   ├── success/page.tsx            # Post-purchase + review page
│   ├── login/page.tsx              # Dev login
│   ├── dashboard/page.tsx          # Analytics dashboard
│   └── api/
│       ├── checkout/route.ts       # Create PaymentIntent + order
│       ├── checkout/abandon/route.ts # Track abandoned carts
│       ├── products/view/route.ts  # Track page views
│       ├── reviews/route.ts        # Submit reviews
│       ├── dashboard/route.ts      # Dashboard data API
│       └── webhooks/stripe/route.ts # Stripe webhook handler
├── components/
│   ├── Nav.tsx
│   ├── ProductCard.tsx
│   ├── CheckoutForm.tsx            # Stripe Elements form
│   ├── ReviewForm.tsx
│   └── ReviewsSection.tsx
├── emails/
│   ├── LicenseEmail.tsx            # License key email
│   └── ReceiptEmail.tsx            # Purchase receipt email
├── lib/
│   ├── supabase.ts                 # Supabase clients
│   ├── stripe.ts                   # Stripe client + license key generator
│   └── email.ts                    # Resend email sender
└── supabase/
    └── schema.sql                  # Full DB schema + seed data
```

---

## Customizing Products

Edit the seed data at the bottom of `supabase/schema.sql`, then re-run it.
Or update directly in the Supabase Table Editor under the `products` table.

Key fields:
- `name` — display name
- `slug` — URL slug (used in `?product=slug`)
- `price_cents` — price in cents (e.g. `7900` = $79.00)
- `stripe_price_id` — the Price ID from your Stripe dashboard
- `features` — array of feature strings
- `featured` — shows "Most popular" badge and purple border

---

## Dashboard Access

Visit `/login` and sign in with the Supabase Auth user you created.

The dashboard shows:
- **Overview** — revenue chart, views by product, recent orders
- **Orders** — full order table with customer details
- **Reviews** — all customer reviews with ratings
- **Abandoned** — checkout drop-off tracking by product and step

---

## Test Cards (Stripe)

| Card | Result |
|---|---|
| `4242 4242 4242 4242` | Success |
| `4000 0000 0000 9995` | Decline |
| `4000 0025 0000 3155` | Requires 3D Secure |

Use any future expiry date and any 3-digit CVC.
