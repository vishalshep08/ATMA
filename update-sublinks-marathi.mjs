import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://jdfzcyswlmwvzhwfwywc.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkZnpjeXN3bG13dnpod2Z3eXdjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAzMTk3MiwiZXhwIjoyMDc4NjA3OTcyfQ.deEcb2vFUu9--UIgzEhJLQ2L8HJmxyhGdNliFQhCzTw'
);

// Sub-link title translations
const linkTranslations = {
  'SMART': 'स्मार्ट (SMART) प्रकल्प',
  'Value Chain Development School (VCDS) under the SMART Project': 'स्मार्ट प्रकल्पाअंतर्गत मूल्यसाखळी विकास शाळा (VCDS)',
  'Cotton Value Chain Development Sub-project – SMART Cotton': 'कापूस मूल्यसाखळी विकास उपप्रकल्प – स्मार्ट कॉटन',
  'Supplementary and Innovative Investment Sub-project': 'पुरक व नाविन्यपूर्ण गुंतवणूक उपप्रकल्प',
  'Within District': 'जिल्हा अंतर्गत',
  'Within State': 'राज्यांतर्गत',
  'Interstate': 'आंतरराज्य',
  'under RAAF': 'राफअ अंतर्गत'
};

function getMarathiTranslation(englishName) {
  return linkTranslations[englishName] || englishName;
}

async function updateSubLinkTranslations() {
  try {
    const { data: page } = await supabase
      .from('landing_pages')
      .select('*')
      .eq('slug', 'schemes')
      .eq('status', 'published')
      .single();

    if (!page || !page.content?.schemes) {
      console.log('❌ No schemes found');
      return;
    }

    // Update schemes with sub-link translations
    const updatedSchemes = page.content.schemes.map(scheme => {
      if (scheme.links && scheme.links.length > 0) {
        // Add Marathi translations to each link
        scheme.links = scheme.links.map(link => ({
          ...link,
          nameMr: getMarathiTranslation(link.name)
        }));
      }
      return scheme;
    });

    // Update database
    const { data: updated, error } = await supabase
      .from('landing_pages')
      .update({ content: { ...page.content, schemes: updatedSchemes } })
      .eq('id', page.id)
      .select();

    if (error) throw error;

    console.log('✅ Successfully updated all sub-link titles with Marathi translations\n');

    // Show summary
    updatedSchemes.forEach((s, i) => {
      if (s.links && s.links.length > 0) {
        console.log(`${i+1}. ${s.titleEn}`);
        s.links.forEach(link => {
          console.log(`   • ${link.name}`);
          console.log(`     मराठी: ${link.nameMr}\n`);
        });
      }
    });

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

updateSubLinkTranslations();
