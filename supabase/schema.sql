-- Navyara database schema.
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to re-run: every statement is idempotent.
--
-- Security model
--   * Every table has Row Level Security on. Nothing is readable or writable
--     unless a policy below allows it.
--   * The site uses the public anon key plus each user's own session. There is
--     no service-role key in the app.
--   * Admin writes need role = 'admin' AND a two-factor (aal2) session.

/* ---------- Roles and profiles ---------- */

do $$ begin
  create type public.user_role as enum ('admin', 'customer');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  role       public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Every new auth user gets a profile. The role is always 'customer' here;
-- admins are promoted by hand (see docs/operations.md), never by the client.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- True for an admin signed in with two-factor. SECURITY DEFINER so policies on
-- other tables can read profiles without exposing them.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false)
     and exists (
       select 1 from public.profiles
       where id = (select auth.uid()) and role = 'admin'
     );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Users can read their own profile (the app checks the role at sign-in).
-- There is deliberately no insert/update/delete policy: nobody can change a
-- role through the API, including their own.
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

/* ---------- Products ---------- */

create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 1 and 120),
  category         text not null check (char_length(category) between 1 and 60),
  price            integer not null check (price between 0 and 10000000),
  compare_at_price integer check (compare_at_price between 0 and 10000000),
  description      text not null default '' check (char_length(description) <= 2000),
  images           text[] not null default '{}' check (cardinality(images) <= 8),
  status           text not null default 'available'
                   check (status in ('available', 'sold_out', 'hidden')),
  featured         boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table public.products enable row level security;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

-- Anyone can see products that aren't hidden. Admins see everything.
drop policy if exists "products: public read" on public.products;
create policy "products: public read" on public.products
  for select to anon, authenticated
  using (status <> 'hidden' or (select public.is_admin()));

drop policy if exists "products: admin insert" on public.products;
create policy "products: admin insert" on public.products
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "products: admin update" on public.products;
create policy "products: admin update" on public.products
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "products: admin delete" on public.products;
create policy "products: admin delete" on public.products
  for delete to authenticated
  using ((select public.is_admin()));

/* ---------- Photo storage ---------- */

-- Public bucket: anyone can view photos by URL. Images only, 8 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product images: admin upload" on storage.objects;
create policy "product images: admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "product images: admin update" on storage.objects;
create policy "product images: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "product images: admin delete" on storage.objects;
create policy "product images: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

/* ---------- Analytics (first-party, anonymous) ---------- */

-- Shop activity for the product team: views, viewing time, order clicks.
-- Anonymous by design: a random per-tab session id, no IP address, no user
-- agent, no cookies. See docs/adr/0006-first-party-analytics.md.
create table if not exists public.analytics_events (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  session_id    uuid not null,
  event         text not null check (event in (
                  'page_view', 'product_view', 'product_dwell',
                  'order_start', 'category_filter', 'instagram_click')),
  path          text not null check (char_length(path) <= 200),
  product_id    text check (char_length(product_id) <= 64),
  value         text check (char_length(value) <= 60),
  duration_ms   integer check (duration_ms between 0 and 3600000),
  device        text not null check (device in ('mobile', 'desktop')),
  referrer_host text check (char_length(referrer_host) <= 100),
  utm_source    text check (char_length(utm_source) <= 60)
);

create index if not exists analytics_events_created_at on public.analytics_events (created_at desc);
create index if not exists analytics_events_product on public.analytics_events (product_id, event)
  where product_id is not null;

alter table public.analytics_events enable row level security;

-- Visitors can add events (the shape is enforced by the checks above) but can
-- never read, change or delete them. Only admins can read.
drop policy if exists "analytics: anyone can record" on public.analytics_events;
create policy "analytics: anyone can record" on public.analytics_events
  for insert to anon, authenticated
  with check (true);

drop policy if exists "analytics: admin read" on public.analytics_events;
create policy "analytics: admin read" on public.analytics_events
  for select to authenticated
  using ((select public.is_admin()));

-- Flood caps. The anon key is public, so anyone technical can insert events
-- straight through Supabase's API and skip /api/events and its rate limit.
-- These checks run inside the database, so they apply however a row arrives.
-- Rows over a limit are dropped silently (no error to probe), and the stats
-- page simply shows fewer events for that day. Raise the limits here if real
-- traffic ever gets close to them.
--   * per visitor (session): 300 events a day
--   * whole site:            20,000 events a day (India time)
-- It also stamps every row with the server's clock, so nobody can backdate
-- events, and deletes events older than 13 months once a day.
create index if not exists analytics_events_session on public.analytics_events (session_id, created_at);

create table if not exists public.analytics_daily_counts (
  day   date primary key,
  count integer not null default 0
);

-- RLS on with no policies and no grants: only the trigger below can touch it.
alter table public.analytics_daily_counts enable row level security;

create or replace function public.analytics_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  total integer;
begin
  new.created_at := now();

  if (
    select count(*) from public.analytics_events
    where session_id = new.session_id and created_at > now() - interval '1 day'
  ) >= 300 then
    return null;
  end if;

  insert into public.analytics_daily_counts as c (day, count) values (today, 1)
  on conflict (day) do update set count = c.count + 1
  returning c.count into total;

  -- First event of the day: housekeeping.
  if total = 1 then
    delete from public.analytics_events where created_at < now() - interval '13 months';
    delete from public.analytics_daily_counts where day < today - 30;
  end if;

  if total > 20000 then
    return null;
  end if;
  return new;
end;
$$;

revoke all on function public.analytics_guard() from public, anon, authenticated;

drop trigger if exists analytics_guard on public.analytics_events;
create trigger analytics_guard
  before insert on public.analytics_events
  for each row execute function public.analytics_guard();

/* ---------- Table privileges ---------- */

-- Projects created with "Grant API access to new tables automatically" off
-- (recommended) expose nothing until granted. Grants say which operations the
-- API roles may attempt; the RLS policies above still decide which rows.
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.profiles to authenticated;
grant insert on public.analytics_events to anon, authenticated;
grant select on public.analytics_events to authenticated;

-- Retention: events older than 13 months are deleted automatically by
-- public.analytics_guard() (see above).
