Supabase setup for my-gov-cms
=================================

This folder contains SQL files to initialize the Supabase database for the CMS.

Files:
- `schema.sql` — creates `profiles` and `posts` tables and a trigger to set `updated_at`.
- `seeds.sql` — example seed rows (uses placeholder UUIDs; replace with real `auth.users` ids).
- `.env.local.example` — placed at project root, example environment variables.

Quick start (Dashboard)
1. Create a Supabase project at https://app.supabase.com/
2. In the Project Dashboard open "SQL Editor" → "New Query"
3. Paste the contents of `schema.sql` and run the query.
4. (Optional) Run `seeds.sql` to insert example data — replace placeholder UUIDs with real user ids.

Setting environment variables
- Copy `.env.local.example` to `.env.local` at the project root.
- Fill `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the Supabase project settings (Project → API).
- If you need server-side elevated operations, add `SUPABASE_SERVICE_ROLE_KEY` to your deployment secrets (never expose it client-side).

Adding users and roles
- Supabase Auth manages `auth.users`. To associate a role with a user, create a row in `public.profiles` where `id` equals the `auth.users.id` and set `role` to `admin` or `editor`.
- Example: Insert a `profiles` row using the user's `id` after they sign up, or use the Admin API to set metadata.

Applying via CLI (optional)
- Install the Supabase CLI: https://supabase.com/docs/guides/cli
- You can run SQL via the Dashboard or use CLI connections to run psql against your project's DB.

Notes
- The code in `src/lib/supabase.js` expects `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to be available in the environment.
- This scaffold uses `public.profiles` (linked to `auth.users`) so you can keep role information outside of `user_metadata` if you prefer. Update your registration flow to create a profile row after signup.
