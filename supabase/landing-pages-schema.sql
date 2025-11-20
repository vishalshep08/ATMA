-- Landing page content management table with approval workflow
-- Status flow: draft -> pending_approval -> published

create table if not exists public.landing_pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  content jsonb, -- flexible schema for sections, images, blogs, etc.
  status text not null default 'draft', -- draft, pending_approval, published, rejected
  editor_id uuid references public.profiles(id) on delete set null,
  admin_id uuid references public.profiles(id) on delete set null,
  rejection_reason text,
  parent_version_id uuid references public.landing_pages(id) on delete cascade, -- for version control: links edits to original
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  published_at timestamptz
);

create index if not exists idx_landing_pages_status on public.landing_pages(status);
create index if not exists idx_landing_pages_editor on public.landing_pages(editor_id);
create index if not exists idx_landing_pages_slug on public.landing_pages(slug);
create index if not exists idx_landing_pages_parent_version on public.landing_pages(parent_version_id);

-- Trigger to update updated_at
drop trigger if exists trg_landing_pages_updated_at on public.landing_pages;
create trigger trg_landing_pages_updated_at
before update on public.landing_pages
for each row
execute function public.set_updated_at();

-- Audit table to log approval/rejection actions
create table if not exists public.page_audit_log (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.landing_pages(id) on delete cascade,
  action text not null, -- created, submitted, approved, rejected, published
  actor_id uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz default now()
);

create index if not exists idx_page_audit_log_page_id on public.page_audit_log(page_id);
create index if not exists idx_page_audit_log_action on public.page_audit_log(action);
