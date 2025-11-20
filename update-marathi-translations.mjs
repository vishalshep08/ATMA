import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://jdfzcyswlmwvzhwfwywc.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkZnpjeXN3bG13dnpod2Z3eXdjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAzMTk3MiwiZXhwIjoyMDc4NjA3OTcyfQ.deEcb2vFUu9--UIgzEhJLQ2L8HJmxyhGdNliFQhCzTw'
);

// Marathi translations mapping
const translations = {
  'National Mission on Natural Farming': 'राष्ट्रीय नैसर्गिक शेती अभियान',
  'Natural Farming – Dr. Panjabrao Deshmukh Natural Farming Mission': 'नैसर्गिक शेती – डॉ. पंजाबराव देशमुख नैसर्गिक शेती मिशन',
  'Paramparagat Krishi Vikas Yojana (500 Groups) – Organic Farming 2022–23': 'परंपरागत कृषी विकास योजना (५०० गट) – सेंद्रीय शेती २०२२–२३',
  'Paramparagat Krishi Vikas Yojana – Organic Farming (850 Groups) 2023–24': 'परंपरागत कृषी विकास योजना – सेंद्रीय शेती (८५० गट) २०२३–२४',
  'Hon. Balasaheb Thackeray Agribusiness and Rural Transformation Project – Hon. Balasaheb Thackeray Agribusiness and Rural Transformation Project (SMART) / Value Chain Development School (VCDS) under the SMART Project / Cotton Value Chain Development Sub-project – SMART Cotton / Supplementary and Innovative Investment Sub-project': 'मा. बाळासाहेब ठाकरे कृषी व्यवसाय व ग्रामीण परिवर्तन प्रकल्प (SMART) / स्मार्ट प्रकल्पाअंतर्गत मूल्यसाखळी विकास शाळा (VCDS) / कापूस मूल्यसाखळी विकास उपप्रकल्प – SMART कॉटन / पुरक व नाविन्यपूर्ण गुंतवणूक उपप्रकल्प',
  'ATMA': 'आत्मा',
  'Registration of Self-Help Groups under ATMA': 'आत्मा अंतर्गत बचत गटांची नोंदणी',
  'Farmer Training / Study Tours – under ATMA (Within District / Within State / Interstate) – under RAAF': 'शेतकरी प्रशिक्षण/अभ्यास दौरे – आत्मा अंतर्गत (जिल्हा अंतर्गत / राज्यांतर्गत / आंतरराज्य) – राफअ अंतर्गत',
  'Demonstrations in Agriculture and Allied Sectors (under ATMA)': 'कृषि व संलग्न क्षेत्राची प्रात्यक्षिके (आत्मा अंतर्गत)',
  'Farmer Training under ATMA – Within District / Within State / Interstate': 'आत्मा अंतर्गत शेतकरी प्रशिक्षण – जिल्हांतर्गत / राज्यांतर्गत / आंतरराज्य',
  'Diploma Course for Agricultural Input Dealers (DAESI)': 'कृषी निविष्ठा विक्रेते यांचे साठी पदविका अभ्यासक्रम (DAESI)',
  'How to establish a Farmer Producer Company': 'शेतकरी उत्पादक कंपनी कशी स्थापन करावी',
  '10,000 FPO – Financial assistance for establishing a Farmer Producer Company': '10,000 FPO – शेतकरी उत्पादक कंपनी स्थापन करण्यासाठी अर्थसाह्य'
};

async function updateTranslations() {
  try {
    // Fetch current schemes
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

    // Update each scheme with Marathi translation
    const updatedSchemes = page.content.schemes.map(scheme => {
      // Try to find matching translation
      const enTitle = scheme.titleEn || scheme.title;
      let mrTitle = scheme.titleMr;

      // Check if we have a translation for this title
      for (const [en, mr] of Object.entries(translations)) {
        if (enTitle.includes(en) || en.includes(enTitle)) {
          mrTitle = mr;
          break;
        }
      }

      return {
        ...scheme,
        titleMr: mrTitle || enTitle // fallback to English if no translation found
      };
    });

    // Update database
    const { data: updated, error } = await supabase
      .from('landing_pages')
      .update({ content: { ...page.content, schemes: updatedSchemes } })
      .eq('id', page.id)
      .select();

    if (error) throw error;

    console.log('✅ Successfully updated all schemes with Marathi translations');
    console.log(`Updated ${updatedSchemes.length} schemes`);
    
    // Show summary
    updatedSchemes.forEach((s, i) => {
      console.log(`${i+1}. ${s.titleEn}`);
      console.log(`   मराठी: ${s.titleMr}`);
    });

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

updateTranslations();
