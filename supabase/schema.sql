-- Supabase schema for my-gov-cms
-- 1) Create a profiles table linked to auth.users to store roles and metadata
-- 2) Create a content table for CMS workflow (posts/articles)

-- Enable extension for gen_random_uuid
create extension if not exists pgcrypto;

-- Profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  role text not null default 'editor',
  avatar_url text,
  created_at timestamptz default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

-- Content table for CMS
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  body text,
  status text not null default 'draft', -- draft, review, published
  author uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_posts_status on public.posts(status);
create index if not exists idx_posts_author on public.posts(author);

-- Trigger to update `updated_at`
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_set_updated_at on public.posts;
create trigger trg_set_updated_at
before update on public.posts
for each row
execute function public.set_updated_at();

-- Optionally enable RLS and simple policies (adjust to your needs)
-- Uncomment the following to enable basic RLS rules that allow
-- authenticated users to insert and manage their own posts.

-- alter table public.posts enable row level security;

-- create policy "Allow authors to manage own posts"
-- on public.posts
-- for all
-- using (auth.role() = 'authenticated' and author = (select id from public.profiles where id = auth.uid()));

-- Note: For production-grade policies, carefully craft policies tested in the Dashboard.
