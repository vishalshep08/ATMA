#!/usr/bin/env node
/*
  Reset users script for my-gov-cms
  - Deletes existing users by email
  - Recreates them fresh with the seed password
  
  Usage: node scripts/reset-users.js
*/

const fs = require('fs');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

// Load .env.local
let envFile = '.env.local';
if (!fs.existsSync('.env.local')) envFile = '.env';
dotenv.config({ path: envFile });
console.log(`[reset-users] loaded env from ${envFile}`);

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing required env vars. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const users = [
  { email: 'bhandariyash@gmail.com', password: 'Test@1234', full_name: 'Yash Admin', role: 'admin' },
  { email: 'last57749@gmail.com', password: 'Test@1234', full_name: 'Last Editor', role: 'editor' },
];

async function deleteUserByEmail(email) {
  console.log(`Attempting to delete user: ${email}`);
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) {
    console.error('Could not list users:', listErr);
    return;
  }
  const user = listData.users.find(u => u.email === email);
  if (user) {
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) {
      console.error(`Failed to delete ${email}:`, error.message);
    } else {
      console.log(`Deleted user: ${email}`);
    }
  } else {
    console.log(`User ${email} not found.`);
  }
}

async function createUser(u) {
  console.log(`Creating auth user: ${u.email}`);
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
    console.error('Could not determine created user id:', data);
    return null;
  }
  console.log(`Created user ${u.email} with id ${userId}`);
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
  console.log('\n=== Deleting old users ===');
  for (const u of users) {
    await deleteUserByEmail(u.email);
  }

  console.log('\n=== Creating fresh users ===');
  for (const u of users) {
    try {
      const userId = await createUser(u);
      if (!userId) {
        console.warn(`Skipping profile for ${u.email} because userId could not be determined.`);
        continue;
      }
      await upsertProfile(userId, u);
    } catch (err) {
      console.error('Unexpected error for', u.email, err);
    }
  }
  console.log('\nReset finished.');
  process.exit(0);
}

main();
