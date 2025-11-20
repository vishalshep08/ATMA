// Simple translation function using Google Translate API via free service
export async function translateText(text, targetLanguage) {
  try {
    // Using Google Translate API via a free endpoint
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLanguage === 'mr' ? 'hi' : 'en'}`
    );
    
    const data = await response.json();
    
    if (data.responseStatus === 200) {
      return data.responseData.translatedText;
    }
    
    return text; // Return original if translation fails
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original if translation fails
  }
}

// Function to detect if text is in Marathi (Devanagari script)
export function isMarathiText(text) {
  // Devanagari Unicode range: U+0900 to U+097F
  const marathiRegex = /[\u0900-\u097F]/g;
  return marathiRegex.test(text);
}

// Function to detect if text is in English
export function isEnglishText(text) {
  // Basic English check - if it contains Latin letters
  return /[a-zA-Z]/.test(text);
}
