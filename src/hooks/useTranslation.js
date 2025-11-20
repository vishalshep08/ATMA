import { useLanguage } from '@/context/LanguageContext';
import { useMemo } from 'react';

export function useTranslation() {
  const { language, translations } = useLanguage();

  const t = useMemo(() => {
    return (key) => {
      const keys = key.split('.');
      let value = translations[language];
      
      for (const k of keys) {
        value = value?.[k];
      }
      
      return value || key;
    };
  }, [language, translations]);

  return { t, language };
}
