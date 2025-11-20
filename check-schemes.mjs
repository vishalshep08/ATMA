import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function restoreSchemes() {
  try {
    // Get ALL versions of schemes page, sorted by date
    const { data: allPages, error: fetchError } = await supabase
      .from('landing_pages')
      .select('*')
      .eq('slug', 'schemes')
      .order('created_at', { ascending: false });

    if (fetchError) throw fetchError;

    console.log(`Found ${allPages.length} versions of schemes page`);
    
    if (allPages.length === 0) {
      console.log('No schemes found in database');
      return;
    }

    // Show all versions
    allPages.forEach((page, index) => {
      console.log(`\nVersion ${index + 1}:`);
      console.log(`  ID: ${page.id}`);
      console.log(`  Status: ${page.status}`);
      console.log(`  Created: ${page.created_at}`);
      console.log(`  Schemes count: ${page.content?.schemes?.length || 0}`);
      
      if (page.content?.schemes) {
        page.content.schemes.slice(0, 3).forEach((scheme, i) => {
          console.log(`    - ${i + 1}. ${scheme.title}`);
        });
        if (page.content.schemes.length > 3) {
          console.log(`    ... and ${page.content.schemes.length - 3} more`);
        }
      }
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

restoreSchemes();
