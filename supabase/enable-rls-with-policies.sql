-- Enable RLS and add policies for profiles

alter table public.profiles enable row level security;

-- Allow authenticated users to read all profiles
create policy "Allow authenticated to read profiles"
on public.profiles
for select
to authenticated
using (true);

-- Allow authenticated users to read their own profile
create policy "Allow users to update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id);

-- Allow service role to do everything
create policy "Allow service role full access"
on public.profiles
to service_role
using (true);
