-- ─── Categories ──────────────────────────────────────────────────────────────
create table if not exists categories (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  slug       text        not null unique,
  created_at timestamptz not null default now()
);

-- ─── Products ─────────────────────────────────────────────────────────────────
create table if not exists products (
  id             uuid        primary key default gen_random_uuid(),
  name           text        not null,
  slug           text        not null unique,
  description    text,
  price          numeric(10,2) not null,
  category_id    uuid        references categories(id) on delete set null,
  stock_quantity int         not null default 0,
  images         text[]      not null default '{}',
  featured       boolean     not null default false,
  size           text,
  scent          text,
  created_at     timestamptz not null default now()
);

-- ─── Orders ───────────────────────────────────────────────────────────────────
create table if not exists orders (
  id               uuid        primary key default gen_random_uuid(),
  customer_name    text        not null,
  customer_email   text        not null,
  customer_phone   text        not null,
  shipping_address text        not null,
  items            jsonb       not null,
  total            numeric(10,2) not null,
  status           text        not null default 'pending',
  paystack_ref     text        unique,
  created_at       timestamptz not null default now()
);

-- ─── Seed categories ──────────────────────────────────────────────────────────
insert into categories (name, slug) values
  ('Body Oils',      'body-oils'),
  ('Reed Diffusers', 'reed-diffusers'),
  ('Car Diffusers',  'car-diffusers')
on conflict (slug) do nothing;

-- ─── Seed products ────────────────────────────────────────────────────────────
-- Run `select id, slug from categories;` first to get the UUIDs, then replace below.
-- insert into products (name, slug, description, price, category_id, stock_quantity, featured, size, scent)
-- values (...);
