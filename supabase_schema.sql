-- Berikash Market: Supabase starter schema
-- Review and run in a NEW Supabase project before connecting a public app.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'buyer' check (role in ('buyer','seller','admin')),
  country_code text,
  preferred_language text not null default 'en' check (preferred_language in ('en','am','om')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  description text,
  category text not null default 'Other',
  price numeric(12,2) not null check (price > 0),
  currency char(3) not null default 'USD',
  image_path text,
  status text not null default 'pending' check (status in ('pending','active','rejected','sold')),
  created_at timestamptz not null default now()
);

create table if not exists public.auctions (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  title text not null,
  description text,
  starting_price numeric(12,2) not null check (starting_price > 0),
  currency char(3) not null default 'USD',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','live','ended','cancelled')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.bids (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid not null references public.auctions(id) on delete cascade,
  bidder_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id),
  product_id uuid not null references public.products(id),
  seller_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null check (amount > 0),
  currency char(3) not null default 'USD',
  status text not null default 'pending' check (status in ('pending','paid','shipped','completed','cancelled','refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.commission_rules (
  id uuid primary key default gen_random_uuid(),
  country_code char(2),
  rate_percent numeric(5,2) not null check (rate_percent >= 0 and rate_percent <= 30),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists products_status_created_idx on public.products(status, created_at desc);
create index if not exists products_seller_idx on public.products(seller_id);
create index if not exists auctions_ends_idx on public.auctions(ends_at);
create index if not exists bids_auction_amount_idx on public.bids(auction_id, amount desc);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.auctions enable row level security;
alter table public.bids enable row level security;
alter table public.orders enable row level security;
alter table public.commission_rules enable row level security;

-- Public can view active products and live/scheduled auctions.
create policy "profiles view own" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "active products public read" on public.products for select using (status = 'active' or seller_id = auth.uid());
create policy "seller creates own products" on public.products for insert to authenticated with check (seller_id = auth.uid());
create policy "seller updates own pending products" on public.products for update to authenticated using (seller_id = auth.uid() and status = 'pending') with check (seller_id = auth.uid());

create policy "public reads auctions" on public.auctions for select using (status in ('scheduled','live','ended'));
create policy "seller creates auctions" on public.auctions for insert to authenticated with check (seller_id = auth.uid());

create policy "bids visible to signed-in users" on public.bids for select to authenticated using (true);
-- Do not allow direct bid inserts from clients. Use a server-side RPC/Edge Function
-- that locks the auction row, checks its time/status, validates the bidder and
-- current highest bid, and records the bid atomically.

create policy "buyer reads own orders" on public.orders for select to authenticated using (buyer_id = auth.uid() or seller_id = auth.uid());
-- Orders and payment state must be created/updated by a trusted server function,
-- never by a browser client.

create policy "commission rules read active" on public.commission_rules for select using (active = true);

-- IMPORTANT:
-- Add admin-only policies through a trusted role/claims design after defining
-- how admin accounts are provisioned. Never let users set their own role='admin'.
-- Configure a private product-images storage bucket and restrictive storage policies.
-- Never expose the Supabase service_role key in frontend code.
