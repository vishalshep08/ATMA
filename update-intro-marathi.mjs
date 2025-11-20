import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://jdfzcyswlmwvzhwfwywc.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkZnpjeXN3bG13dnpod2Z3eXdjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAzMTk3MiwiZXhwIjoyMDc4NjA3OTcyfQ.deEcb2vFUu9--UIgzEhJLQ2L8HJmxyhGdNliFQhCzTw'
);

async function updateIntroWithTranslations() {
  try {
    const { data: page } = await supabase
      .from('landing_pages')
      .select('*')
      .eq('slug', 'home')
      .eq('status', 'published')
      .single();

    if (!page || !page.content?.sections) {
      console.log('❌ No home page found');
      return;
    }

    const englishIntro = `<p>Agriculture Technology Management Agency (ATMA) is a pioneering initiative designed to enhance the dissemination of modern agricultural technologies. At <strong>ATMA Satara</strong>, we are committed to empowering the farming community by promoting integrated farming systems, sustainable cultivation practices, and innovative agri-technologies.</p>
<p>We work to strengthen farmer-centric extension services, build capacities through training and guidance, and create effective linkages between farmers, research institutions, and market opportunities. Our mission is to support holistic agricultural development and ensure that farmers have access to the resources and knowledge they need for long-term success.</p>`;

    const marathiIntro = `<p>कृषी तंत्रज्ञान व्यवस्थापन संस्था (आत्मा) हा आधुनिक कृषी तंत्रज्ञानाचा प्रसार करण्यासाठी डिজाइन केलेला एक अग्रणी उपक्रम आहे. <strong>आत्मा सातारा</strong>येथे, आम्ही एकीकृत शेती प्रणाली, टिकाऊ लागवड पद्धती आणि नाविन्यपूर्ण कृषी-तंत्रज्ञान प्रचार करून शेती समुदायाला सक्षम करण्यासाठी प्रतिबद्ध आहोत.</p>
<p>आम्ही शेतकरी-केंद्रित विस्तार सेवा मजबूत करण्यासाठी, प्रशिक्षण आणि मार्गदर्शनाद्वारे क्षमता निर्माण करण्यासाठी, आणि शेतकरी, संशोधन संस्था आणि बाजार संधींमध्ये प्रभावी संबंध तयार करण्यासाठी कार्य करतो. आमचा मिशन सर्वांगीण कृषी विकास समर्थन करणे आणि शेतकर्‍यांना दीर्घकालीन यशासाठी आवश्यक संसाधन आणि ज्ञान उपलब्ध असल्याची खातरी करणे आहे.</p>`;

    // Update sections with bilingual body
    const updatedSections = page.content.sections.map(section => {
      if (section.type === 'intro') {
        return {
          ...section,
          body: {
            en: englishIntro,
            mr: marathiIntro
          }
        };
      }
      return section;
    });

    const { error } = await supabase
      .from('landing_pages')
      .update({ content: { ...page.content, sections: updatedSections } })
      .eq('id', page.id);

    if (error) throw error;

    console.log('✅ Successfully updated intro section with Marathi translation\n');
    console.log('English:');
    console.log(englishIntro);
    console.log('\n\nMarathi:');
    console.log(marathiIntro);

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

updateIntroWithTranslations();
