# Landing Page CMS with Editor & Admin Approval Workflow

Complete setup guide for the role-based landing page content management system.

## What's Included

### Database Schema (`supabase/landing-pages-schema.sql`)
- `landing_pages` table: Stores all landing pages with approval workflow
- `page_audit_log` table: Tracks all actions (created, submitted, approved, rejected, published)
- Status flow: `draft` → `pending_approval` → `published` (or `rejected`)

### Editor Dashboard (`/editor/dashboard`)
Editors can:
- **View** all their pages with status badges (draft, pending, published, rejected)
- **Create** new landing pages
- **Edit** pages with flexible content sections (title, body, image URL)
- **Add/Remove** multiple sections per page
- **Save as Draft** for later editing
- **Submit for Approval** when ready for admin review

### Admin Dashboard (`/admin/dashboard`)
Admins can:
- **Review** all pending pages in a list
- **View** detailed page content before deciding
- **Approve & Publish** pages to make them live
- **Reject** pages with optional feedback/reason
- **Unpublish** already-published pages if needed
- **View Stats** showing pending, published, and rejected counts

### Public Landing Page (`/`)
- Displays all published pages
- First published page shown as hero section
- Other pages displayed in a grid
- Shows page title, description, and content sections with images
- No authentication required

## Setup Instructions

### 1. Apply Database Schema

Go to **Supabase Dashboard** → **SQL Editor** → **New Query** and run:

```sql
-- From supabase/landing-pages-schema.sql
create table if not exists public.landing_pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  content jsonb,
  status text not null default 'draft',
  editor_id uuid references public.profiles(id) on delete set null,
  admin_id uuid references public.profiles(id) on delete set null,
  rejection_reason text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  published_at timestamptz
);

create index if not exists idx_landing_pages_status on public.landing_pages(status);
create index if not exists idx_landing_pages_editor on public.landing_pages(editor_id);
create index if not exists idx_landing_pages_slug on public.landing_pages(slug);

drop trigger if exists trg_landing_pages_updated_at on public.landing_pages;
create trigger trg_landing_pages_updated_at
before update on public.landing_pages
for each row
execute function public.set_updated_at();

create table if not exists public.page_audit_log (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.landing_pages(id) on delete cascade,
  action text not null,
  actor_id uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz default now()
);

create index if not exists idx_page_audit_log_page_id on public.page_audit_log(page_id);
create index if not exists idx_page_audit_log_action on public.page_audit_log(action);
```

### 2. Disable RLS (or Set Up Policies)

Run this to allow authenticated users to read profiles:

```sql
alter table public.profiles disable row level security;
alter table public.landing_pages disable row level security;
```

Or if you want RLS enabled (more secure):
```sql
-- Enable RLS on landing_pages
alter table public.landing_pages enable row level security;

-- Allow authenticated users to read all pages
create policy "Allow authenticated to read landing_pages"
on public.landing_pages
for select
to authenticated
using (true);

-- Allow editors to insert and update their own pages
create policy "Allow editors to manage own pages"
on public.landing_pages
for update
to authenticated
using (editor_id = auth.uid());
```

### 3. Test the Workflow

1. **Start dev server:**
   ```powershell
   npm run dev
   ```

2. **Log in as Editor:**
   - Go to `http://localhost:3000/login/editor`
   - Email: `last57749@gmail.com`
   - Password: `Test@1234`

3. **Create a Landing Page:**
   - Click "+ Create New Page"
   - Fill title (e.g., "About Us"), slug (e.g., "about-us")
   - Add 1-2 sections with title, body, and optional image URL
   - Click "Submit for Approval"

4. **Review as Admin:**
   - Go to `http://localhost:3000/login/admin`
   - Email: `bhandariyash948@gmail.com`
   - Password: `admin123`
   - Click "Review" on the pending page
   - Click "✓ Approve & Publish"

5. **View Published Page:**
   - Go to `http://localhost:3000` (home page)
   - Your published page should appear!

## File Structure

```
src/
├── app/
│   ├── page.js                           # Public landing page (published content)
│   ├── login/
│   │   ├── admin/page.js                 # Admin login
│   │   └── editor/page.js                # Editor login
│   ├── admin/
│   │   └── dashboard/
│   │       └── page.js                   # Admin approval dashboard
│   └── editor/
│       └── dashboard/
│           ├── page.js                   # Editor main dashboard
│           ├── new/page.js               # Redirect to create new page
│           └── edit/[id]/
│               └── page.js               # Create/edit page form
├── lib/
│   └── supabase.js                       # Supabase client
└── ...

supabase/
├── schema.sql                            # Profiles & posts tables
├── landing-pages-schema.sql              # Landing pages & audit log
├── seeds.sql                             # Example seed data
├── disable-rls.sql                       # RLS helpers
└── enable-rls-with-policies.sql          # RLS with policies
```

## Key Features

### Approval Workflow
- **Editor**: Creates content, submits for review (status: pending_approval)
- **Admin**: Reviews and approves (status: published) or rejects (status: rejected)
- **Public**: Only published pages are visible

### Flexible Content
- Each page can have multiple sections
- Each section has: title, body text, optional image URL
- Content stored as JSONB for easy scaling

### Audit Trail
- Every action (create, submit, approve, reject) is logged
- Tracks who did it and when
- Optional notes for rejections

### Status Management
- **Draft**: Editor is still working, not submitted
- **Pending Approval**: Waiting for admin review
- **Published**: Live on public landing page
- **Rejected**: Admin rejected with reason; editor can re-submit

## API Endpoints Used

All interaction is via Supabase REST API (automatically handled by supabase-js client):

- `GET /landing_pages` → Fetch pages (filtered by status, editor_id)
- `POST /landing_pages` → Create new page
- `PATCH /landing_pages` → Update page
- `DELETE /landing_pages` → Delete page
- `GET /page_audit_log` → View action history

## Future Enhancements

- [ ] Real-time collaboration (multiple editors on same page)
- [ ] Version history & rollback
- [ ] Rich text editor instead of plain textarea
- [ ] Image upload instead of just URL
- [ ] Multi-language support
- [ ] Schedule publish date/time
- [ ] Page preview before approval
- [ ] Editor comments/feedback system
- [ ] Activity feed / notifications

## Troubleshooting

**Issue**: Getting 406 error when editor tries to view/submit pages
- **Solution**: Make sure RLS is disabled on `landing_pages` table, or proper RLS policies are applied

**Issue**: Admin dashboard shows no pending pages
- **Solution**: Make sure you're logged in as admin user and pages are actually in `pending_approval` status

**Issue**: Published pages not showing on landing page
- **Solution**: Make sure pages have `status = 'published'` in database. Check browser console for errors.

