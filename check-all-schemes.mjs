import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchemes() {
  try {
    const { data: pages } = await supabase
      .from('landing_pages')
      .select('id, slug, status, created_at, content')
      .eq('slug', 'schemes')
      .order('created_at', { ascending: false });

    console.log('All scheme versions:');
    pages.forEach((p, i) => {
      const pageId = p.id.substring(0, 8);
      console.log(`\nVersion ${i+1} (ID: ${pageId}...)`);
      console.log(`  Status: ${p.status}`);
      console.log(`  Created: ${p.created_at}`);
      console.log(`  Schemes: ${p.content?.schemes?.length || 0}`);
      if (p.content?.schemes?.length > 0) {
        p.content.schemes.slice(0, 3).forEach((s, idx) => {
          const links = s.links?.length || 0;
          const hasLink = s.link ? 'yes' : 'no';
          console.log(`    ${idx+1}. ${s.titleEn || s.title} (links: ${links}, link: ${hasLink})`);
        });
      }
    });
  } catch (err) {
    console.error('Error:', err.message);
  }
}

checkSchemes();
