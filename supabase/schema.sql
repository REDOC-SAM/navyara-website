-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  category         text not null,
  price            integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price >= 0),
  description      text not null default '',
  images           text[] not null default '{}',
  status           text not null default 'available'
                   check (status in ('available', 'sold_out', 'hidden')),
  featured         boolean not null default false,
  created_at       timestamptz not null default now()
);

-- The website talks to Supabase only from the server with the service-role key.
-- Row Level Security with no policies blocks the public anon key entirely.
alter table public.products enable row level security;

-- Public bucket for product photos (anyone can view, only the server can upload).
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;
