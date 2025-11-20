-- Disable RLS on profiles table to allow anon reads (for now)
-- You can add proper RLS policies later if needed

alter table public.profiles disable row level security;
alter table public.posts disable row level security;
