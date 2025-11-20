import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://jdfzcyswlmwvzhwfwywc.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkZnpjeXN3bG13dnpod2Z3eXdjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAzMTk3MiwiZXhwIjoyMDc4NjA3OTcyfQ.deEcb2vFUu9--UIgzEhJLQ2L8HJmxyhGdNliFQhCzTw'
);

// Exact mapping based on scheme titles
const schemeTranslations = [
  {
    en: 'National Mission on Natural Farming',
    mr: 'राष्ट्रीय नैसर्गिक शेती अभियान'
  },
  {
    en: 'Natural Farming – Dr. Panjabrao Deshmukh Natural Farming Mission',
    mr: 'नैसर्गिक शेती – डॉ. पंजाबराव देशमुख नैसर्गिक शेती मिशन'
  },
  {
    en: 'Paramparagat Krishi Vikas Yojana (500 Groups) – Organic Farming 2022–23',
    mr: 'परंपरागत कृषी विकास योजना (५०० गट) – सेंद्रीय शेती २०२२–२३'
  },
  {
    en: 'Paramparagat Krishi Vikas Yojana – Organic Farming (850 Groups) 2023–24',
    mr: 'परंपरागत कृषी विकास योजना – सेंद्रीय शेती (८५० गट) २०२३–२४'
  },
  {
    en: 'Hon. Balasaheb Thackeray Agribusiness and Rural Transformation Project',
    mr: 'मा. बाळासाहेब ठाकरे कृषी व्यवसाय व ग्रामीण परिवर्तन प्रकल्प (SMART)'
  },
  {
    en: 'ATMA',
    mr: 'आत्मा'
  },
  {
    en: 'Registration of Self-Help Groups under ATMA',
    mr: 'आत्मा अंतर्गत बचत गटांची नोंदणी'
  },
  {
    en: 'Farmer Training / Study Tours – under ATMA',
    mr: 'शेतकरी प्रशिक्षण/अभ्यास दौरे – आत्मा अंतर्गत'
  },
  {
    en: 'Demonstrations in Agriculture and Allied Sectors (under ATMA)',
    mr: 'कृषि व संलग्न क्षेत्राची प्रात्यक्षिके (आत्मा अंतर्गत)'
  },
  {
    en: 'Farmer Training under ATMA',
    mr: 'आत्मा अंतर्गत शेतकरी प्रशिक्षण'
  },
  {
    en: 'Diploma Course for Agricultural Input Dealers (DAESI)',
    mr: 'कृषी निविष्ठा विक्रेते यांचे साठी पदविका अभ्यासक्रम (DAESI)'
  },
  {
    en: 'How to establish a Farmer Producer Company',
    mr: 'शेतकरी उत्पादक कंपनी कशी स्थापन करावी'
  },
  {
    en: '10,000 FPO',
    mr: '10,000 FPO – शेतकरी उत्पादक कंपनी स्थापन करण्यासाठी अर्थसाह्य'
  }
];

function findTranslation(enTitle) {
  // First try exact match
  const exact = schemeTranslations.find(t => t.en === enTitle);
  if (exact) return exact.mr;

  // Then try partial match (for titles that contain the key phrase)
  for (const trans of schemeTranslations) {
    if (enTitle.includes(trans.en)) {
      return trans.mr;
    }
  }

  // Fallback
  return enTitle;
}

async function updateTranslations() {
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

    const updatedSchemes = page.content.schemes.map(scheme => {
      const enTitle = scheme.titleEn || scheme.title;
      const mrTitle = findTranslation(enTitle);

      return {
        ...scheme,
        titleMr: mrTitle
      };
    });

    const { data: updated, error } = await supabase
      .from('landing_pages')
      .update({ content: { ...page.content, schemes: updatedSchemes } })
      .eq('id', page.id)
      .select();

    if (error) throw error;

    console.log('✅ Successfully updated all schemes with Marathi translations\n');
    console.log('Updated schemes:');
    updatedSchemes.forEach((s, i) => {
      console.log(`${i+1}. ${s.titleEn}`);
      console.log(`   मराठी: ${s.titleMr}\n`);
    });

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

updateTranslations();
