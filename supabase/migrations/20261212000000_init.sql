-- For You shop: one-time setup for a fresh Supabase project.
-- Run it in the Supabase dashboard (SQL Editor > New query > paste > Run),
-- or with the Supabase CLI: `supabase db push`.
-- Safe to run more than once.

-- ---------------------------------------------------------------------------
-- Orders: written and read only by the server (service role). Guests order
-- without accounts, so the table has RLS on and no policies for anon/authenticated.
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null default '',
  address text not null,
  house_no text,
  landmark text,
  society text,
  state text,
  district text,
  pin_code text,
  size text not null,
  payment_method text not null default 'upi',
  upi_txn_id text,
  screenshot_path text,
  items jsonb not null default '[]'::jsonb,
  shirt_count integer not null default 0,
  subtotal integer not null default 0,
  discount integer not null default 0,
  shipping integer not null default 0,
  total integer not null default 0,
  status text not null default 'new',
  constraint orders_payment_method_check check (payment_method in ('upi', 'cod')),
  constraint orders_status_check check (status in ('new', 'paid', 'printing', 'shipped', 'delivered', 'cancelled'))
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant all on public.orders to service_role;

-- ---------------------------------------------------------------------------
-- Admins: Supabase Auth users allowed into /admin. Only the server reads it.
-- Add an admin after creating their login under Authentication > Users:
--   insert into public.admin_users (user_id)
--   select id from auth.users where email = 'owner@example.com'
--   on conflict do nothing;
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant all on public.admin_users to service_role;

-- ---------------------------------------------------------------------------
-- Private bucket for customer designs, payment screenshots and the UPI QR.
-- Files are shown to admins through short-lived signed URLs only.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('order-files', 'order-files', false, 8388608, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
