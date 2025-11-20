-- Seed data for my-gov-cms (example)
-- NOTE: You cannot insert into auth.users directly from here safely.
-- Create profile rows using existing auth.user ids (replace with real ids)

-- Example profile UUIDs (replace with the uuids of real auth.users)
-- NOTE: These profiles assume matching `auth.users` rows already exist with the same UUIDs.
-- If you need to create auth users as part of seeding, use the Supabase Admin API / CLI (service role key) instead of inserting into `auth.users` from here.
insert into public.profiles (id, full_name, role, avatar_url, email)
values
  ('11111111-1111-4111-8111-111111111111', 'Yash Admin', 'admin', null, 'bhandariyash@gmail.com'),
  ('22222222-2222-4222-8222-222222222222', 'Last Editor', 'editor', null, 'last57749@gmail.com')
on conflict (id) do nothing;

-- Example posts
insert into public.posts (id, title, slug, body, status, author, published_at)
values
  (gen_random_uuid(), 'Welcome to the CMS', 'welcome-to-cms', 'This is the first post.', 'published', '11111111-1111-4111-8111-111111111111', now()),
  (gen_random_uuid(), 'Editor Draft', 'editor-draft', 'Draft content by editor.', 'draft', '22222222-2222-4222-8222-222222222222', null)
on conflict (slug) do nothing;
