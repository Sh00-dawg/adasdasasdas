-- ═══════════════════════════════════════════════
--  NYX  —  Supabase Schema
--  Run this in your Supabase SQL editor
-- ═══════════════════════════════════════════════

-- Products table
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  features text[] default '{}',
  price_cents integer not null,
  stripe_price_id text unique not null,
  icon text default '⚡',
  badge text,
  featured boolean default false,
  active boolean default true,
  created_at timestamptz default now()
);

-- Orders table
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text unique not null,
  stripe_payment_intent_id text,
  customer_name text not null,
  customer_email text not null,
  product_id uuid references products(id),
  product_name text not null,
  amount_cents integer not null,
  license_key text unique not null,
  status text default 'pending' check (status in ('pending','paid','refunded')),
  email_sent boolean default false,
  created_at timestamptz default now()
);

-- Reviews table
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id),
  product_id uuid references products(id),
  customer_name text not null,
  rating integer not null check (rating between 1 and 5),
  body text,
  created_at timestamptz default now()
);

-- Page views table (lightweight analytics)
create table if not exists page_views (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null,
  ip_hash text,
  user_agent text,
  created_at timestamptz default now()
);

-- Abandoned checkouts table
create table if not exists abandoned_checkouts (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id),
  product_name text not null,
  step text not null,
  created_at timestamptz default now()
);

-- ── Row Level Security ────────────────────────────────────────

-- Products: public read
alter table products enable row level security;
create policy "Public read products" on products for select using (active = true);

-- Orders: service role only (no public access)
alter table orders enable row level security;
create policy "Service role only orders" on orders using (false);

-- Reviews: public read, insert via service role
alter table reviews enable row level security;
create policy "Public read reviews" on reviews for select using (true);
create policy "Service role insert reviews" on reviews for insert with check (true);

-- Page views: insert only via service role
alter table page_views enable row level security;
create policy "Service role insert views" on page_views for insert with check (true);

-- Abandoned checkouts: service role only
alter table abandoned_checkouts enable row level security;
create policy "Service role only abandoned" on abandoned_checkouts using (false);

-- ── Seed products ────────────────────────────────────────────
-- Replace stripe_price_id values with your real Stripe Price IDs

insert into products (name, slug, description, features, price_cents, stripe_price_id, icon, badge, featured) values
(
  'FlowForge Pro',
  'flowforge-pro',
  'Automate workflows visually with a drag-and-drop builder. Connect 200+ apps and ship automations in minutes, not weeks.',
  array['Visual drag-and-drop builder','200+ app integrations','Real-time execution logs','Team collaboration (5 seats)','Lifetime updates'],
  7900,
  'price_REPLACE_FLOWFORGE',
  '⚡',
  'Most popular',
  true
),
(
  'DataVault',
  'datavault',
  'Encrypted cloud database with automatic backups, point-in-time recovery, and fine-grained team access controls.',
  array['AES-256 encryption at rest','Automated daily backups','Version history & recovery','50 GB included storage','GDPR compliant'],
  4900,
  'price_REPLACE_DATAVAULT',
  '🗄️',
  null,
  false
),
(
  'ShieldSync',
  'shieldsync',
  'Enterprise-grade security monitoring, real-time threat detection, and one-click compliance reporting for your stack.',
  array['Real-time threat alerts','SOC 2 Type II reports','SSO & MFA enforcement','Unlimited team seats','Priority support (4h SLA)'],
  12900,
  'price_REPLACE_SHIELDSYNC',
  '🛡️',
  'Enterprise',
  false
);

-- ── Helper view: dashboard stats ─────────────────────────────
create or replace view dashboard_stats as
select
  (select coalesce(sum(amount_cents),0) from orders where status='paid') as revenue_cents,
  (select count(*) from orders where status='paid') as total_orders,
  (select count(*) from page_views) as total_views,
  (select count(*) from abandoned_checkouts) as total_abandoned;
