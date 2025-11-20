import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function addSchemes() {
  try {
    // Read schemes data
    const schemesFile = fs.readFileSync(path.join(__dirname, 'schemes-data.json'), 'utf-8');
    const schemesData = JSON.parse(schemesFile);

    // Add IDs to schemes
    const schemesWithIds = schemesData.map((scheme, index) => ({
      id: `scheme-${Date.now()}-${index}`,
      title: scheme.titleEn,
      titleEn: scheme.titleEn,
      titleMr: scheme.titleMr,
      link: scheme.link,
      links: []
    }));

    // Get or create the schemes page
    let { data: page, error: fetchError } = await supabase
      .from('landing_pages')
      .select('*')
      .eq('slug', 'schemes')
      .eq('status', 'published')
      .is('parent_version_id', null)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    const pageData = {
      title: 'Schemes',
      slug: 'schemes',
      layout_type: 'schemes',
      description: 'Government Agriculture Schemes',
      content: {
        schemes: schemesWithIds
      },
      status: 'pending_approval',
      ...(!page && { created_at: new Date().toISOString() }),
      updated_at: new Date().toISOString()
    };

    let result;
    if (page) {
      // Update existing page - create a new version
      const { data: updated, error: updateError } = await supabase
        .from('landing_pages')
        .update({
          status: 'pending_approval',
          content: pageData.content,
          updated_at: new Date().toISOString()
        })
        .eq('id', page.id)
        .select();

      if (updateError) throw updateError;
      result = updated;
    } else {
      // Create new page
      const { data: created, error: createError } = await supabase
        .from('landing_pages')
        .insert([pageData])
        .select();

      if (createError) throw createError;
      result = created;
    }

    console.log('✅ Successfully added schemes to database');
    console.log(`Total schemes added: ${schemesWithIds.length}`);
    console.log('Status: pending_approval (awaiting admin review)');
  } catch (error) {
    console.error('❌ Error adding schemes:', error.message);
    process.exit(1);
  }
}

addSchemes();
