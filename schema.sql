-- Family Grocery App schema
-- Run this in the Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists grocery_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('pantry', 'freezer', 'fridge', 'shopping_list')),
  name text not null,
  quantity text,
  notes text,
  icon text,
  checked boolean not null default false,
  created_at timestamptz not null default now(),
  position int
);

create index if not exists grocery_items_category_idx on grocery_items (category);

-- No Supabase Auth is used, so allow the anon key full access via RLS policies
-- (the anon key is only ever shared with trusted family members via a private link).
alter table grocery_items enable row level security;

create policy "Allow anon full access" on grocery_items
  for all
  using (true)
  with check (true);

-- Enable Realtime so all connected clients get live INSERT/UPDATE/DELETE events
alter publication supabase_realtime add table grocery_items;
