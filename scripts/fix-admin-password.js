#!/usr/bin/env node
/*
  Fix admin user password
*/

const fs = require('fs');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

let envFile = '.env.local';
if (!fs.existsSync('.env.local')) envFile = '.env';
dotenv.config({ path: envFile });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing env vars');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

async function main() {
  console.log('Fetching all users...');
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  
  if (listErr) {
    console.error('Error listing users:', listErr);
    process.exit(1);
  }

  const adminUser = listData.users.find(u => u.email === 'bhandariyash@gmail.com');
  if (!adminUser) {
    console.error('Admin user not found');
    process.exit(1);
  }

  console.log(`Found admin user: ${adminUser.email} (id: ${adminUser.id})`);
  console.log('Updating password to Test@1234...');

  const { error: updateErr } = await supabase.auth.admin.updateUserById(adminUser.id, {
    password: 'Test@1234',
  });

  if (updateErr) {
    console.error('Error updating password:', updateErr);
    process.exit(1);
  }

  console.log('✓ Admin user password updated successfully');
  process.exit(0);
}

main();
