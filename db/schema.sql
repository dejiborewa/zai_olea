-- Application schema for Neon Postgres.
-- Run with `npm run db:setup` (also creates the Better Auth tables).
-- Safe to re-run: every statement is idempotent.

-- ─── Categories ──────────────────────────────────────────────────────────────
create table if not exists categories (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  slug       text        not null unique,
  created_at timestamptz not null default now()
);

-- ─── Products ────────────────────────────────────────────────────────────────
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

create index if not exists orders_customer_email_idx on orders (customer_email);

-- Price breakdown, filled in by the server when checkout starts.
-- An order is created as 'pending' and only becomes 'paid' once Paystack
-- confirms the exact amount.
alter table orders add column if not exists subtotal        numeric(10,2);
alter table orders add column if not exists delivery_fee    numeric(10,2) not null default 0;
alter table orders add column if not exists delivery_region text;

-- True when an order was paid but there wasn't enough stock for every item
-- (two customers paid for the last one). Restock or refund these.
alter table orders add column if not exists stock_short boolean not null default false;

-- ─── Seed categories ──────────────────────────────────────────────────────────
insert into categories (name, slug) values
  ('Body Oils',      'body-oils'),
  ('Reed Diffusers', 'reed-diffusers'),
  ('Car Diffusers',  'car-diffusers'),
  ('Incense', 'incense')
on conflict (slug) do nothing;

-- ─── Seed products ────────────────────────────────────────────────────────────
insert into products (name, slug, description, price, category_id, stock_quantity, images, featured, size, scent)
values
  (
    'Tropical Breeze Body Oil',
    'tropical-breeze-body-oil',
    'A refreshing blend of tropical fruits and warm florals that transports you to sun-drenched shores. Notes of mango, coconut and hibiscus leave skin luminous and lightly scented all day.',
    12000,
    (select id from categories where slug = 'body-oils'),
    25,
    array['ZaiOlea/tropical_breeze_tme8tu.jpg'],
    true,
    '100ml',
    'Tropical Breeze'
  ),
  (
    'Signature Body Oil',
    'signature-body-oil',
    'Our iconic scent. A sophisticated blend of warm musks, vanilla and light woodsy notes. Deeply nourishing and long-lasting — this is the fragrance that defines Zai Olea.',
    12000,
    (select id from categories where slug = 'body-oils'),
    30,
    array['ZaiOlea/signature_body_oil_xwnhhf.jpg'],
    true,
    '100ml',
    'Signature'
  ),
  (
    'Dark Leather Body Oil',
    'dark-leather-body-oil',
    'Bold and intoxicating. Rich notes of leather, oud and dark amber create a statement scent that lingers beautifully on skin. For those who wear their confidence.',
    12000,
    (select id from categories where slug = 'body-oils'),
    20,
    array['ZaiOlea/dark_leather_oagog0.jpg'],
    true,
    '100ml',
    'Dark Leather'
  ),
  (
    'Signature Reed Diffuser',
    'signature-reed-diffuser',
    'Fill your space with our beloved Signature scent. Warm musks and subtle vanilla create an inviting atmosphere that greets you at the door and lingers through every room.',
    15000,
    (select id from categories where slug = 'reed-diffusers'),
    15,
    array['ZaiOlea/signature_diffuser_ad1wk3.jpg'],
    true,
    '100ml',
    'Signature'
  ),
  (
    'Pure Blossom Reed Diffuser',
    'pure-blossom-reed-diffuser',
    'Light and airy. Delicate notes of white flowers, peony and fresh linen create a clean, uplifting ambiance perfect for living spaces and bedrooms.',
    15000,
    (select id from categories where slug = 'reed-diffusers'),
    18,
    array['ZaiOlea/pure_blossom_jcbkub.jpg'],
    false,
    '100ml',
    'Pure Blossom'
  ),
  (
    'Signature Car Diffuser',
    'signature-car-diffuser',
    'Bring the Zai Olea Signature experience to every drive. Long-lasting scent in a sleek, compact design that clips to any vent.',
    3500,
    (select id from categories where slug = 'car-diffusers'),
    40,
    array['ZaiOlea/car_diffuser_uimz3o.jpg'],
    false,
    '10ml',
    'Signature'
  ),
  (
    'Pure Blossom Car Diffuser',
    'pure-blossom-car-diffuser',
    'Fresh florals and clean linen for a serene daily commute. Our Pure Blossom scent in a travel-ready, vent-clip format.',
    3500,
    (select id from categories where slug = 'car-diffusers'),
    35,
    array['ZaiOlea/car_diffuser_uimz3o.jpg'],
    false,
    '10ml',
    'Pure Blossom'
  ),
  (
    'Signature Incense',
    'signature-incense',
    'Our beloved Signature scent in incense form. Each stick fills your space with warm musks, vanilla and subtle woods — a slow, meditative burn for moments of stillness.',
    30000,
    (select id from categories where slug = 'incense'),
    30,
    array['ZaiOlea/signature_incense_xzhkyk.jpg', 'ZaiOlea/sincense_open_bottle_h173gm.jpg'],
    false,
    '',
    'Signature'
  ),
  (
    'Oud Incense',
    'oud-incense',
    'Deep, resinous oud smoke with hints of dark amber and spice. Rich and grounding, this incense transforms any room into a sanctuary.',
    30000,
    (select id from categories where slug = 'incense'),
    30,
    array['ZaiOlea/signature_oud_iwrte5.jpg', 'ZaiOlea/sincense_open_bottle_h173gm.jpg'],
    false,
    '',
    'Oud'
  )
on conflict (slug) do nothing;
