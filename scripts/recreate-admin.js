#!/usr/bin/env node
/*
  Delete and recreate admin user with simple password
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
  console.log('Step 1: Listing all users...');
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  
  if (listErr) {
    console.error('Error listing users:', listErr);
    process.exit(1);
  }

  const adminUser = listData.users.find(u => u.email === 'bhandariyash948@gmail.com');
  
  if (adminUser) {
    console.log(`\nStep 2: Deleting existing admin user (id: ${adminUser.id})...`);
    const { error: delErr } = await supabase.auth.admin.deleteUser(adminUser.id);
    if (delErr) {
      console.error('Error deleting user:', delErr);
      process.exit(1);
    }
    console.log('✓ Admin user deleted');
    
    // Wait a moment for deletion to complete
    await new Promise(r => setTimeout(r, 1000));
  } else {
    console.log('\nStep 2: Admin user does not exist, creating fresh...');
  }

  console.log('\nStep 3: Creating admin user with password "admin123"...');
  const { data: createData, error: createErr } = await supabase.auth.admin.createUser({
    email: 'bhandariyash948@gmail.com',
    password: 'admin123',
    email_confirm: true,
    user_metadata: { full_name: 'Yash Admin', role: 'admin' },
  });

  if (createErr) {
    console.error('Error creating user:', createErr);
    process.exit(1);
  }

  const newAdminId = createData?.user?.id;
  console.log(`✓ Admin user created with id: ${newAdminId}`);

  console.log('\nStep 4: Deleting old admin profile (if exists)...');
  const { error: delProfileErr } = await supabase
    .from('profiles')
    .delete()
    .eq('email', 'bhandariyash@gmail.com');
  
  if (delProfileErr) {
    console.log('(No old profile found or error deleting, continuing...)');
  } else {
    console.log('✓ Old profile deleted');
  }

  console.log('\nStep 5: Upserting new admin profile...');
  const { error: profileErr } = await supabase.from('profiles').upsert(
    {
      id: newAdminId,
      full_name: 'Yash Admin',
      role: 'admin',
      email: 'bhandariyash@gmail.com',
    },
    { onConflict: ['id'] }
  );

  if (profileErr) {
    console.error('Error upserting profile:', profileErr);
    process.exit(1);
  }

  console.log('✓ Admin profile upserted');
  console.log('\n✅ Setup complete!');
  console.log('Login with:');
  console.log('  Email: bhandariyash948@gmail.com');
  console.log('  Password: admin123');
  process.exit(0);
}

main();
