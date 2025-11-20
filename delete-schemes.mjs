import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function deleteSchemes() {
  try {
    const { data: deleted, error } = await supabase
      .from('landing_pages')
      .delete()
      .eq('slug', 'schemes');

    if (error) throw error;

    console.log('✅ All schemes deleted from database');
    console.log('Total records deleted:', deleted?.length || 0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

deleteSchemes();
