import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://jdfzcyswlmwvzhwfwywc.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkZnpjeXN3bG13dnpod2Z3eXdjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAzMTk3MiwiZXhwIjoyMDc4NjA3OTcyfQ.deEcb2vFUu9--UIgzEhJLQ2L8HJmxyhGdNliFQhCzTw'
);

(async () => {
  try {
    const { data: page } = await supabase
      .from('landing_pages')
      .select('content')
      .eq('slug', 'schemes')
      .eq('status', 'published')
      .single();

    if (page?.content?.schemes) {
      const schemes = page.content.schemes;
      console.log('Total schemes:', schemes.length);
      schemes.forEach((s, i) => {
        const hasLinks = s.links && s.links.length > 0;
        const hasLink = !!s.link;
        console.log(`${i+1}. ${s.titleEn} - links: ${s.links?.length || 0}, link: ${hasLink}`);
        if (hasLinks) {
          s.links.forEach(l => console.log(`   - ${l.name}: ${l.url}`));
        }
      });
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
})();
