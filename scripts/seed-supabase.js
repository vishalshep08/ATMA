#!/usr/bin/env node
/*
  Seed script for my-gov-cms
  - Creates auth users using the Supabase Admin API (requires service role key)
  - Upserts `public.profiles` rows that reference the created auth user ids

  Usage:
    1) Copy `.env.local.example` to `.env.local` and add `SUPABASE_SERVICE_ROLE_KEY` and `NEXT_PUBLIC_SUPABASE_URL` (or set env vars)
    2) Run: `node scripts/seed-supabase.js`

  WARNING: Keep `SUPABASE_SERVICE_ROLE_KEY` secret. Run this only from a secure environment.
*/

const fs = require('fs');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables: prefer .env.local (Next.js convention), fall back to .env
let envFile = '.env';
if (fs.existsSync('.env.local')) envFile = '.env.local';
else if (fs.existsSync('.env')) envFile = '.env';
dotenv.config({ path: envFile });
console.log(`[seed-supabase] loaded env from ${envFile}`);

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing required env vars. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const users = [
  { email: 'bhandariyash948@gmail.com', password: 'admin123', full_name: 'Yash Admin', role: 'admin' },
  { email: 'last57749@gmail.com', password: 'Test@1234', full_name: 'Last Editor', role: 'editor' },
];

async function upsertUser(u) {
  console.log(`Creating or updating auth user: ${u.email}`);
  
  // Try to get existing user by email
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  let existingUser = null;
  if (!listErr && listData?.users) {
    existingUser = listData.users.find(user => user.email === u.email);
  }

  if (existingUser) {
    console.log(`User ${u.email} already exists. Updating password.`);
    const { error: updateErr } = await supabase.auth.admin.updateUserById(existingUser.id, {
      password: u.password,
      user_metadata: { full_name: u.full_name, role: u.role },
    });
    if (updateErr) {
      console.error('updateUser error:', updateErr.message || updateErr);
      return null;
    }
    return existingUser.id;
  }

  // Create new user if doesn't exist
  const { data, error } = await supabase.auth.admin.createUser({
    email: u.email,
    password: u.password,
    email_confirm: true,
    user_metadata: { full_name: u.full_name, role: u.role },
  });

  if (error) {
    console.error('createUser error:', error.message || error);
    return null;
  }

  const userId = data?.user?.id || data?.id || null;
  if (!userId) {
    console.error('Could not determine created user id from response:', data);
    return null;
  }
  return userId;
}

async function upsertProfile(userId, u) {
  console.log(`Upserting profile for user id ${userId}`);
  const { data, error } = await supabase.from('profiles').upsert(
    {
      id: userId,
      full_name: u.full_name,
      role: u.role,
      email: u.email,
    },
    { onConflict: ['id'] }
  );
  if (error) {
    console.error('profiles upsert error:', error.message || error);
    return false;
  }
  return true;
}

async function main() {
  for (const u of users) {
    try {
      const userId = await upsertUser(u);
      if (!userId) {
        console.warn(`Skipping profile for ${u.email} because userId could not be determined.`);
        continue;
      }
      await upsertProfile(userId, u);
    } catch (err) {
      console.error('Unexpected error for', u.email, err);
    }
  }
  console.log('Seeding finished.');
  process.exit(0);
}

main();
