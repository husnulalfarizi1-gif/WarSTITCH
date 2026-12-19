-- ============================================================
-- WarSTITCH / Toko Ibu War - Supabase schema
-- Backend: Postgres (Supabase)
-- Role: customer, admin (default admin email: husnulalfarizi1@gmail.com)
-- Catatan: Frontend memakai Supabase JS v2 + anon key.
--          JANGAN pernah pakai service_role key di frontend.
-- ============================================================

-- 1) Extension
create extension if not exists pgcrypto;

-- ============================================================
-- 2) Helper: updated_at otomatis
-- ============================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- 3) Tabel utama
-- ============================================================

-- Profil pengguna (terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  role text not null default 'customer',
  address text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_role_check check (role in ('customer', 'admin'))
);

create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_email_idx on public.profiles(email);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Pengaturan toko (key-value)
create table if not exists public.settings (
  key text primary key,
  value text,
  description text,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_settings_updated_at on public.settings;
create trigger trg_settings_updated_at
before update on public.settings
for each row execute function public.set_updated_at();

-- Kategori produk
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  collection text, -- contoh: wanita, pria, melayu, seragam
  description text,
  image text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_collection_idx on public.categories(collection);
create index if not exists categories_active_idx on public.categories(active);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

-- Produk
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique, -- ID lama dari js/data.js, contoh: 'pria-kemeja-casual'
  name text not null,
  collection text, -- wanita/pria/melayu/seragam (dipakai frontend)
  category text, -- nama/slug kategori tampilan (dipakai frontend)
  category_id uuid references public.categories(id) on delete set null,
  price numeric(12,2) not null default 0,
  image text, -- URL/path gambar utama
  gallery text[] not null default '{}', -- daftar gambar tambahan
  colors text[] not null default '{}',
  sizes text[] not null default '{}',
  description text,
  material text, -- bahan
  stitching text, -- detail jahitan
  stock integer not null default 0,
  status text not null default 'active', -- active/inactive/draft
  weight_gram integer,
  estimated_days integer, -- estimasi pengerjaan (hari)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_status_check check (status in ('active', 'inactive', 'draft')),
  constraint products_price_check check (price >= 0),
  constraint products_stock_check check (stock >= 0)
);

create index if not exists products_legacy_id_idx on public.products(legacy_id);
create index if not exists products_collection_idx on public.products(collection);
create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists products_status_idx on public.products(status);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Keranjang (1 keranjang per user)
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_carts_updated_at on public.carts;
create trigger trg_carts_updated_at
before update on public.carts
for each row execute function public.set_updated_at();

-- Item keranjang
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id text not null, -- legacy_id atau uuid produk (text agar cocok dengan ID lama)
  name text not null,
  image text,
  price numeric(12,2) not null default 0,
  size text,
  color text,
  qty integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cart_items_qty_check check (qty > 0),
  constraint cart_items_price_check check (price >= 0)
);

create index if not exists cart_items_cart_id_idx on public.cart_items(cart_id);
create index if not exists cart_items_product_id_idx on public.cart_items(product_id);

drop trigger if exists trg_cart_items_updated_at on public.cart_items;
create trigger trg_cart_items_updated_at
before update on public.cart_items
for each row execute function public.set_updated_at();

-- ============================================================
-- 4) Nomor pesanan otomatis (WS-YYYYMMDD-XXXX)
-- ============================================================
-- Fungsi ini menghasilkan nomor pesanan unik berbasis tanggal.
-- Bisa dipakai sebagai DEFAULT kolom order_number, atau dipanggil
-- manual dari frontend/RPC. Format: WS-20261219-0001
create sequence if not exists public.order_number_seq;

create or replace function public.generate_order_number()
returns text
language plpgsql
as $$
declare
  v_date text;
  v_seq integer;
  v_result text;
begin
  v_date := to_char(now() at time zone 'Asia/Jakarta', 'YYYYMMDD');
  v_seq := nextval('public.order_number_seq');
  v_result := 'WS-' || v_date || '-' || lpad((v_seq % 10000)::text, 4, '0');
  return v_result;
end;
$$;

-- ============================================================
-- 5) Pesanan, item pesanan, custom order
-- ============================================================

-- Pesanan reguler (dari katalog/keranjang)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default public.generate_order_number(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text,
  email text,
  address text,
  total numeric(12,2) not null default 0,
  payment_method text not null default 'transfer bank',
  payment_option text not null default 'penuh',
  status text not null default 'diterima',
  payment_status text not null default 'belum dibayar',
  notes text,
  admin_note text,
  shipping_method text, -- ambil di toko / kirim
  tracking_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_total_check check (total >= 0),
  constraint orders_status_check check (status in (
    'diterima',
    'menunggu konfirmasi admin',
    'menunggu pembayaran',
    'sedang dijahit',
    'finishing',
    'siap diambil/dikirim',
    'selesai',
    'dibatalkan'
  )),
  constraint orders_payment_status_check check (payment_status in (
    'belum dibayar',
    'menunggu verifikasi',
    'DP dibayar',
    'lunas',
    'ditolak'
  )),
  constraint orders_payment_method_check check (payment_method in (
    'transfer bank',
    'QRIS',
    'langsung di toko'
  )),
  constraint orders_payment_option_check check (payment_option in ('penuh', 'DP'))
);

create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_created_at_idx on public.orders(created_at desc);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- Item pesanan
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text, -- legacy_id atau uuid produk (text agar cocok dengan ID lama)
  name text not null,
  image text,
  price numeric(12,2) not null default 0,
  qty integer not null default 1,
  size text,
  color text,
  subtotal numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  constraint order_items_qty_check check (qty > 0),
  constraint order_items_price_check check (price >= 0),
  constraint order_items_subtotal_check check (subtotal >= 0)
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_product_id_idx on public.order_items(product_id);

-- Pesanan custom/jahit
create table if not exists public.custom_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default public.generate_order_number(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text,
  email text,
  address text,
  garment_type text, -- jenis pakaian (kemeja, gamis, dll)
  model text,
  fabric text, -- bahan
  fabric_color text,
  qty integer not null default 1,
  size text,
  needed_date date,
  measurements jsonb not null default '{}'::jsonb, -- chest, waist, hip, shoulder, sleeve, shirt_length, pants_length
  reference_images text[] not null default '{}',
  notes text,
  status text not null default 'diterima',
  payment_status text not null default 'belum dibayar',
  payment_method text default 'transfer bank',
  payment_option text default 'penuh',
  total numeric(12,2) not null default 0,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint custom_orders_qty_check check (qty > 0),
  constraint custom_orders_total_check check (total >= 0),
  constraint custom_orders_status_check check (status in (
    'diterima',
    'menunggu konfirmasi admin',
    'menunggu pembayaran',
    'sedang dijahit',
    'finishing',
    'siap diambil/dikirim',
    'selesai',
    'dibatalkan'
  )),
  constraint custom_orders_payment_status_check check (payment_status in (
    'belum dibayar',
    'menunggu verifikasi',
    'DP dibayar',
    'lunas',
    'ditolak'
  )),
  constraint custom_orders_payment_method_check check (payment_method in (
    'transfer bank',
    'QRIS',
    'langsung di toko'
  )),
  constraint custom_orders_payment_option_check check (payment_option in ('penuh', 'DP'))
);

create index if not exists custom_orders_user_id_idx on public.custom_orders(user_id);
create index if not exists custom_orders_status_idx on public.custom_orders(status);
create index if not exists custom_orders_created_at_idx on public.custom_orders(created_at desc);

drop trigger if exists trg_custom_orders_updated_at on public.custom_orders;
create trigger trg_custom_orders_updated_at
before update on public.custom_orders
for each row execute function public.set_updated_at();

-- Pembayaran
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  method text not null default 'transfer bank',
  option text not null default 'penuh',
  amount numeric(12,2) not null default 0,
  dp_amount numeric(12,2) not null default 0,
  proof_url text, -- path/URL bukti bayar di storage
  status text not null default 'menunggu verifikasi',
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payments_amount_check check (amount >= 0),
  constraint payments_dp_amount_check check (dp_amount >= 0),
  constraint payments_status_check check (status in (
    'belum dibayar',
    'menunggu verifikasi',
    'DP dibayar',
    'lunas',
    'ditolak'
  )),
  constraint payments_method_check check (method in (
    'transfer bank',
    'QRIS',
    'langsung di toko'
  )),
  constraint payments_option_check check (option in ('penuh', 'DP'))
);

create index if not exists payments_order_id_idx on public.payments(order_id);
create index if not exists payments_user_id_idx on public.payments(user_id);
create index if not exists payments_status_idx on public.payments(status);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

-- Riwayat status pesanan (audit trail)
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint order_status_history_status_check check (status in (
    'diterima',
    'menunggu konfirmasi admin',
    'menunggu pembayaran',
    'sedang dijahit',
    'finishing',
    'siap diambil/dikirim',
    'selesai',
    'dibatalkan'
  ))
);

create index if not exists order_status_history_order_id_idx on public.order_status_history(order_id);
create index if not exists order_status_history_created_at_idx on public.order_status_history(created_at desc);

-- Galeri
create table if not exists public.galleries (
  id uuid primary key default gen_random_uuid(),
  title text,
  image text not null,
  type text, -- contoh: hasil jahit, suasana toko, custom
  description text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists galleries_active_idx on public.galleries(active);
create index if not exists galleries_type_idx on public.galleries(type);

drop trigger if exists trg_galleries_updated_at on public.galleries;
create trigger trg_galleries_updated_at
before update on public.galleries
for each row execute function public.set_updated_at();

-- Ulasan/review
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  product_id text, -- legacy_id atau uuid produk
  rating integer not null,
  comment text,
  image text,
  is_visible boolean not null default true,
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_rating_check check (rating between 1 and 5)
);

create index if not exists reviews_user_id_idx on public.reviews(user_id);
create index if not exists reviews_order_id_idx on public.reviews(order_id);
create index if not exists reviews_product_id_idx on public.reviews(product_id);

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

-- ============================================================
-- 6) Fungsi admin check (SECURITY DEFINER, search_path aman)
-- ============================================================
-- Dipakai oleh RLS policy untuk menentukan apakah user adalah admin.
-- Hanya email pemilik (husnulalfarizi1@gmail.com) yang bisa menjadi admin,
-- walaupun ada user lain yang role-nya diubah menjadi 'admin'.
-- SECURITY DEFINER agar bisa membaca profiles tanpa terhalang RLS user.
-- search_path dikunci ke public untuk mencegah search_path hijacking.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and lower(coalesce(p.email, '')) = 'husnulalfarizi1@gmail.com'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================
-- 7) Auto-insert profile saat user baru daftar (auth.users trigger)
-- ============================================================
-- Setiap user baru otomatis mendapat row di public.profiles dengan role 'customer'.
-- Email admin default: husnulalfarizi1@gmail.com (lihat seed/comment di bawah).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', null),
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(public.profiles.full_name, excluded.full_name),
        updated_at = now();
  return new;
end;
$$;

-- Trigger pada auth.users (jalankan sebagai postgres/supabase_admin di SQL Editor)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================
-- 8) Trigger bantu: set user_id/order_number & catat riwayat status
-- ============================================================

-- Pastikan cart.user_id = auth.uid() saat insert oleh user biasa (juga dipaksa oleh RLS)
create or replace function public.set_cart_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_carts_set_owner on public.carts;
create trigger trg_carts_set_owner
before insert on public.carts
for each row execute function public.set_cart_owner();

-- Saat order dibuat, pastikan user_id terisi dari auth.uid() bila kosong
create or replace function public.set_order_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;
  if new.order_number is null or btrim(new.order_number) = '' then
    new.order_number := public.generate_order_number();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_orders_set_owner on public.orders;
create trigger trg_orders_set_owner
before insert on public.orders
for each row execute function public.set_order_owner();

drop trigger if exists trg_custom_orders_set_owner on public.custom_orders;
create trigger trg_custom_orders_set_owner
before insert on public.custom_orders
for each row execute function public.set_order_owner();

-- Catat riwayat status otomatis saat order dibuat/berubah status
create or replace function public.log_order_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_history (order_id, status, note, changed_by)
    values (new.id, new.status, 'Pesanan dibuat', auth.uid());
    return new;
  end if;

  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.order_status_history (order_id, status, note, changed_by)
    values (new.id, new.status, coalesce(new.admin_note, 'Status diperbarui'), auth.uid());
  end if;
  return new;
end;
$$;

drop trigger if exists trg_orders_log_status on public.orders;
create trigger trg_orders_log_status
after insert or update of status on public.orders
for each row execute function public.log_order_status();

-- ============================================================
-- 9) ROW LEVEL SECURITY (RLS)
-- ============================================================
-- Prinsip: data pelanggan hanya bisa diakses pemiliknya atau admin.
-- Katalog publik (produk/kategori/galeri/setting) bisa dibaca publik.

alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.custom_orders enable row level security;
alter table public.payments enable row level security;
alter table public.order_status_history enable row level security;
alter table public.galleries enable row level security;
alter table public.reviews enable row level security;

-- Paksa RLS juga untuk pemilik tabel (defense in depth)
alter table public.profiles force row level security;
alter table public.settings force row level security;
alter table public.categories force row level security;
alter table public.products force row level security;
alter table public.carts force row level security;
alter table public.cart_items force row level security;
alter table public.orders force row level security;
alter table public.order_items force row level security;
alter table public.custom_orders force row level security;
alter table public.payments force row level security;
alter table public.order_status_history force row level security;
alter table public.galleries force row level security;
alter table public.reviews force row level security;

-- ---------- PROFILES ----------
-- User hanya boleh baca profil sendiri; admin boleh baca semua.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

-- User boleh insert profil miliknya sendiri (fallback jika trigger tidak jalan).
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
to authenticated
with check (id = auth.uid() and role = 'customer');

-- User boleh update profil sendiri TAPI tidak boleh mengubah role.
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (
  public.is_admin()
  or (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  )
);

-- Hanya admin yang boleh delete profile (opsional, jarang dipakai).
drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
on public.profiles for delete
to authenticated
using (public.is_admin());

-- Hardening tambahan: cabut hak update kolom role dari anon/authenticated.
-- Admin tetap bisa lewat service_role/SQL Editor. Policy di atas juga mencegahnya.
revoke update (role) on public.profiles from anon, authenticated;

-- ---------- SETTINGS ----------
-- Publik boleh baca pengaturan toko (mis. nomor WA, alamat).
drop policy if exists "settings_select_public" on public.settings;
create policy "settings_select_public"
on public.settings for select
to anon, authenticated
using (true);

drop policy if exists "settings_write_admin" on public.settings;
create policy "settings_write_admin"
on public.settings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------- CATEGORIES ----------
-- Publik hanya bisa baca kategori aktif; admin bisa semua.
drop policy if exists "categories_select_public_active" on public.categories;
create policy "categories_select_public_active"
on public.categories for select
to anon, authenticated
using (active = true or public.is_admin());

drop policy if exists "categories_insert_admin" on public.categories;
create policy "categories_insert_admin"
on public.categories for insert
to authenticated
with check (public.is_admin());

drop policy if exists "categories_update_admin" on public.categories;
create policy "categories_update_admin"
on public.categories for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "categories_delete_admin" on public.categories;
create policy "categories_delete_admin"
on public.categories for delete
to authenticated
using (public.is_admin());

-- ---------- PRODUCTS ----------
-- Publik hanya bisa baca produk aktif; admin bisa semua.
drop policy if exists "products_select_public_active" on public.products;
create policy "products_select_public_active"
on public.products for select
to anon, authenticated
using (status = 'active' or public.is_admin());

drop policy if exists "products_insert_admin" on public.products;
create policy "products_insert_admin"
on public.products for insert
to authenticated
with check (public.is_admin());

drop policy if exists "products_update_admin" on public.products;
create policy "products_update_admin"
on public.products for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "products_delete_admin" on public.products;
create policy "products_delete_admin"
on public.products for delete
to authenticated
using (public.is_admin());

-- ---------- CARTS ----------
-- Hanya pemilik cart.
drop policy if exists "carts_select_own" on public.carts;
create policy "carts_select_own"
on public.carts for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "carts_insert_own" on public.carts;
create policy "carts_insert_own"
on public.carts for insert
to authenticated
with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "carts_update_own" on public.carts;
create policy "carts_update_own"
on public.carts for update
to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "carts_delete_own" on public.carts;
create policy "carts_delete_own"
on public.carts for delete
to authenticated
using (user_id = auth.uid() or public.is_admin());

-- ---------- CART ITEMS ----------
-- Akses lewat kepemilikan cart.
drop policy if exists "cart_items_select_own" on public.cart_items;
create policy "cart_items_select_own"
on public.cart_items for select
to authenticated
using (
  public.is_admin() or exists (
    select 1 from public.carts c
    where c.id = cart_items.cart_id and c.user_id = auth.uid()
  )
);

drop policy if exists "cart_items_insert_own" on public.cart_items;
create policy "cart_items_insert_own"
on public.cart_items for insert
to authenticated
with check (
  public.is_admin() or exists (
    select 1 from public.carts c
    where c.id = cart_items.cart_id and c.user_id = auth.uid()
  )
);

drop policy if exists "cart_items_update_own" on public.cart_items;
create policy "cart_items_update_own"
on public.cart_items for update
to authenticated
using (
  public.is_admin() or exists (
    select 1 from public.carts c
    where c.id = cart_items.cart_id and c.user_id = auth.uid()
  )
)
with check (
  public.is_admin() or exists (
    select 1 from public.carts c
    where c.id = cart_items.cart_id and c.user_id = auth.uid()
  )
);

drop policy if exists "cart_items_delete_own" on public.cart_items;
create policy "cart_items_delete_own"
on public.cart_items for delete
to authenticated
using (
  public.is_admin() or exists (
    select 1 from public.carts c
    where c.id = cart_items.cart_id and c.user_id = auth.uid()
  )
);

-- ---------- ORDERS ----------
-- User hanya bisa baca order miliknya; insert order miliknya; admin bisa semua.
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
on public.orders for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own"
on public.orders for insert
to authenticated
with check ((user_id = auth.uid() or public.is_admin()));

-- Admin boleh update semua. User tidak diberi policy update (hanya baca/insert milik sendiri).
drop policy if exists "orders_update_admin_only" on public.orders;
create policy "orders_update_admin_only"
on public.orders for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "orders_delete_admin" on public.orders;
create policy "orders_delete_admin"
on public.orders for delete
to authenticated
using (public.is_admin());

-- ---------- ORDER ITEMS ----------
-- Akses mengikuti kepemilikan order.
drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin"
on public.order_items for select
to authenticated
using (
  public.is_admin() or exists (
    select 1 from public.orders o
    where o.id = order_items.order_id and o.user_id = auth.uid()
  )
);

drop policy if exists "order_items_insert_own_or_admin" on public.order_items;
create policy "order_items_insert_own_or_admin"
on public.order_items for insert
to authenticated
with check (
  public.is_admin() or exists (
    select 1 from public.orders o
    where o.id = order_items.order_id and o.user_id = auth.uid()
  )
);

drop policy if exists "order_items_update_admin" on public.order_items;
create policy "order_items_update_admin"
on public.order_items for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "order_items_delete_admin" on public.order_items;
create policy "order_items_delete_admin"
on public.order_items for delete
to authenticated
using (public.is_admin());

-- ---------- CUSTOM ORDERS ----------
drop policy if exists "custom_orders_select_own_or_admin" on public.custom_orders;
create policy "custom_orders_select_own_or_admin"
on public.custom_orders for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "custom_orders_insert_own" on public.custom_orders;
create policy "custom_orders_insert_own"
on public.custom_orders for insert
to authenticated
with check (user_id = auth.uid() or public.is_admin());

-- Admin update semua; user tidak boleh update (konsisten dengan orders).
drop policy if exists "custom_orders_update_admin_only" on public.custom_orders;
create policy "custom_orders_update_admin_only"
on public.custom_orders for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "custom_orders_delete_admin" on public.custom_orders;
create policy "custom_orders_delete_admin"
on public.custom_orders for delete
to authenticated
using (public.is_admin());

-- ---------- PAYMENTS ----------
drop policy if exists "payments_select_own_or_admin" on public.payments;
create policy "payments_select_own_or_admin"
on public.payments for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

-- User boleh insert pembayaran untuk order miliknya sendiri.
drop policy if exists "payments_insert_own" on public.payments;
create policy "payments_insert_own"
on public.payments for insert
to authenticated
with check (
  (user_id = auth.uid() or public.is_admin())
  and (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = payments.order_id and o.user_id = auth.uid()
    )
  )
);

-- Hanya admin yang memverifikasi/mengubah status pembayaran.
drop policy if exists "payments_update_admin" on public.payments;
create policy "payments_update_admin"
on public.payments for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "payments_delete_admin" on public.payments;
create policy "payments_delete_admin"
on public.payments for delete
to authenticated
using (public.is_admin());

-- ---------- ORDER STATUS HISTORY ----------
drop policy if exists "order_status_history_select_own_or_admin" on public.order_status_history;
create policy "order_status_history_select_own_or_admin"
on public.order_status_history for select
to authenticated
using (
  public.is_admin() or exists (
    select 1 from public.orders o
    where o.id = order_status_history.order_id and o.user_id = auth.uid()
  )
);

-- Insert history biasanya lewat trigger (SECURITY DEFINER) / admin.
drop policy if exists "order_status_history_insert_admin" on public.order_status_history;
create policy "order_status_history_insert_admin"
on public.order_status_history for insert
to authenticated
with check (public.is_admin());

-- ---------- GALLERIES ----------
drop policy if exists "galleries_select_public_active" on public.galleries;
create policy "galleries_select_public_active"
on public.galleries for select
to anon, authenticated
using (active = true or public.is_admin());

drop policy if exists "galleries_insert_admin" on public.galleries;
create policy "galleries_insert_admin"
on public.galleries for insert
to authenticated
with check (public.is_admin());

drop policy if exists "galleries_update_admin" on public.galleries;
create policy "galleries_update_admin"
on public.galleries for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "galleries_delete_admin" on public.galleries;
create policy "galleries_delete_admin"
on public.galleries for delete
to authenticated
using (public.is_admin());

-- ---------- REVIEWS ----------
-- Publik boleh baca review yang visible.
drop policy if exists "reviews_select_public" on public.reviews;
create policy "reviews_select_public"
on public.reviews for select
to anon, authenticated
using (is_visible = true or public.is_admin() or user_id = auth.uid());

-- User hanya boleh insert review untuk order miliknya yang sudah selesai.
drop policy if exists "reviews_insert_own_completed_order" on public.reviews;
create policy "reviews_insert_own_completed_order"
on public.reviews for insert
to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.orders o
    where o.id = reviews.order_id
      and o.user_id = auth.uid()
      and o.status = 'selesai'
  )
);

-- User boleh edit review miliknya; admin boleh moderasi.
drop policy if exists "reviews_update_admin_or_owner" on public.reviews;
create policy "reviews_update_admin_or_owner"
on public.reviews for update
to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (
  public.is_admin()
  or (user_id = auth.uid() and is_visible = true)
);

drop policy if exists "reviews_delete_admin" on public.reviews;
create policy "reviews_delete_admin"
on public.reviews for delete
to authenticated
using (public.is_admin());

-- ============================================================
-- 9b) GRANT — hak akses dasar untuk peran anon/authenticated
-- ============================================================
-- RLS menentukan BARIS mana yang boleh diakses; GRANT membuka hak di
-- level tabel. Tanpa ini request dari browser gagal dengan
-- "permission denied for table ..." walaupun RLS sudah benar.
grant usage on schema public to anon, authenticated;

grant select on public.settings, public.categories, public.products,
  public.galleries, public.reviews to anon, authenticated;

grant select, insert, update, delete on
  public.settings, public.categories, public.products, public.galleries,
  public.reviews, public.carts, public.cart_items, public.orders,
  public.order_items, public.custom_orders, public.payments,
  public.order_status_history, public.profiles to authenticated;

grant usage on sequence public.order_number_seq to authenticated;

-- Jangan biarkan pelanggan mengubah role sendiri (dapat ditimpa GRANT di atas).
revoke update (role) on public.profiles from anon, authenticated;

-- ============================================================
-- 10) STORAGE BUCKETS + POLICIES
-- ============================================================
-- Bucket:
--   product-images  : publik (gambar produk)
--   gallery-images  : publik (galeri)
--   design-uploads  : privat (referensi desain custom order)
--   payment-proofs  : privat (bukti pembayaran)
--
-- Catatan path yang disarankan:
--   design-uploads/{auth.uid()}/...
--   payment-proofs/{auth.uid()}/...

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif']),
  ('gallery-images', 'gallery-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif']),
  ('design-uploads', 'design-uploads', false, 10485760, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read untuk bucket publik
drop policy if exists "storage_public_read_product_images" on storage.objects;
create policy "storage_public_read_product_images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

drop policy if exists "storage_public_read_gallery_images" on storage.objects;
create policy "storage_public_read_gallery_images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'gallery-images');

-- Admin manage bucket publik
drop policy if exists "storage_admin_insert_product_images" on storage.objects;
create policy "storage_admin_insert_product_images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "storage_admin_update_product_images" on storage.objects;
create policy "storage_admin_update_product_images"
on storage.objects for update
to authenticated
using (bucket_id = 'product-images' and public.is_admin())
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "storage_admin_delete_product_images" on storage.objects;
create policy "storage_admin_delete_product_images"
on storage.objects for delete
to authenticated
using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "storage_admin_insert_gallery_images" on storage.objects;
create policy "storage_admin_insert_gallery_images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'gallery-images' and public.is_admin());

drop policy if exists "storage_admin_update_gallery_images" on storage.objects;
create policy "storage_admin_update_gallery_images"
on storage.objects for update
to authenticated
using (bucket_id = 'gallery-images' and public.is_admin())
with check (bucket_id = 'gallery-images' and public.is_admin());

drop policy if exists "storage_admin_delete_gallery_images" on storage.objects;
create policy "storage_admin_delete_gallery_images"
on storage.objects for delete
to authenticated
using (bucket_id = 'gallery-images' and public.is_admin());

-- Design uploads (privat): user hanya akses folder miliknya, admin semua.
drop policy if exists "storage_design_select_own_or_admin" on storage.objects;
create policy "storage_design_select_own_or_admin"
on storage.objects for select
to authenticated
using (
  bucket_id = 'design-uploads'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

drop policy if exists "storage_design_insert_own_or_admin" on storage.objects;
create policy "storage_design_insert_own_or_admin"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'design-uploads'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

drop policy if exists "storage_design_update_own_or_admin" on storage.objects;
create policy "storage_design_update_own_or_admin"
on storage.objects for update
to authenticated
using (
  bucket_id = 'design-uploads'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
)
with check (
  bucket_id = 'design-uploads'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

drop policy if exists "storage_design_delete_own_or_admin" on storage.objects;
create policy "storage_design_delete_own_or_admin"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'design-uploads'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

-- Payment proofs (privat): user hanya akses folder miliknya, admin semua.
drop policy if exists "storage_payment_select_own_or_admin" on storage.objects;
create policy "storage_payment_select_own_or_admin"
on storage.objects for select
to authenticated
using (
  bucket_id = 'payment-proofs'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

drop policy if exists "storage_payment_insert_own_or_admin" on storage.objects;
create policy "storage_payment_insert_own_or_admin"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'payment-proofs'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

drop policy if exists "storage_payment_update_own_or_admin" on storage.objects;
create policy "storage_payment_update_own_or_admin"
on storage.objects for update
to authenticated
using (
  bucket_id = 'payment-proofs'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
)
with check (
  bucket_id = 'payment-proofs'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

drop policy if exists "storage_payment_delete_own_or_admin" on storage.objects;
create policy "storage_payment_delete_own_or_admin"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'payment-proofs'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

-- ============================================================
-- 11) SEED AWAL
-- ============================================================

-- Pengaturan toko (silakan sesuaikan nilainya)
insert into public.settings (key, value, description) values
  ('store_name', 'WarSTITCH', 'Nama toko'),
  ('store_tagline', 'Jahit rapi, nyaman dipakai', 'Tagline toko'),
  ('whatsapp_number', '6289606943542', 'Nomor WhatsApp admin (format internasional, tanpa +)'),
  ('store_address', 'Alamat toko belum diisi', 'Alamat toko'),
  ('store_email', 'husnulalfarizi1@gmail.com', 'Email toko/admin'),
  ('store_hours', 'Senin-Sabtu 08.00-17.00', 'Jam operasional'),
  ('bank_name', 'BCA', 'Nama bank untuk transfer'),
  ('bank_account_name', 'WarSTITCH', 'Nama pemilik rekening'),
  ('bank_account_number', '0000000000', 'Nomor rekening'),
  ('qris_image_url', '', 'URL gambar QRIS (isi setelah upload)'),
  ('dp_percent', '50', 'Persentase DP default')
on conflict (key) do update set
  value = excluded.value,
  description = excluded.description,
  updated_at = now();

-- Contoh kategori awal (opsional, aman di-run ulang)
insert into public.categories (name, slug, collection, description, active, sort_order)
values
  ('Wanita', 'wanita', 'wanita', 'Koleksi pakaian wanita', true, 1),
  ('Pria', 'pria', 'pria', 'Koleksi pakaian pria', true, 2),
  ('Melayu', 'melayu', 'melayu', 'Koleksi pakaian Melayu', true, 3),
  ('Seragam', 'seragam', 'seragam', 'Seragam sekolah/kantor/komunitas', true, 4)
on conflict (slug) do update set
  name = excluded.name,
  collection = excluded.collection,
  description = excluded.description,
  active = excluded.active,
  sort_order = excluded.sort_order,
  updated_at = now();

-- ============================================================
-- 12) CATATAN PENTING UNTUK PEMILIK (jalankan manual di Supabase)
-- ============================================================
-- A. Buat user admin lewat Supabase Auth Dashboard:
--    - Email: husnulalfarizi1@gmail.com
--    - Password: (tentukan sendiri)
--    - Confirm email
--
-- B. Setelah user admin dibuat, jadikan role admin dengan SQL ini
--    (jalankan di Supabase SQL Editor):
--
--    update public.profiles
--    set role = 'admin', full_name = 'Admin WarSTITCH'
--    where email = 'husnulalfarizi1@gmail.com';
--
--    Jika profile belum ada (mis. trigger belum aktif saat user dibuat), jalankan:
--
--    insert into public.profiles (id, email, full_name, role)
--    select id, email, 'Admin WarSTITCH', 'admin'
--    from auth.users
--    where email = 'husnulalfarizi1@gmail.com'
--    on conflict (id) do update set role = 'admin', full_name = excluded.full_name;
--
-- C. Frontend hanya boleh memakai:
--    - SUPABASE_URL
--    - SUPABASE_ANON_KEY
--    JANGAN masukkan service_role key ke HTML/JS/GitHub Pages.
--
-- D. Storage:
--    - Upload gambar produk/galeri ke bucket publik (product-images, gallery-images).
--    - Upload referensi desain ke design-uploads/{user_id}/...
--    - Upload bukti bayar ke payment-proofs/{user_id}/...
--
-- E. Jika frontend butuh insert order + order_items dalam satu aksi,
--    pertimbangkan membuat RPC/function transaksi di tahap berikutnya.
--    Schema ini sudah menyiapkan RLS agar insert item mengikuti owner order.
-- ============================================================





