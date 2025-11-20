'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from '@/data/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Only run on client side
    setIsClient(true);
    
    // Load saved language from localStorage
    const savedLanguage = localStorage.getItem('language') || 'en';
    setLanguageState(savedLanguage);
  }, []);

  const toggleLanguage = (lang) => {
    const newLanguage = lang || (language === 'en' ? 'mr' : 'en');
    setLanguageState(newLanguage);
    localStorage.setItem('language', newLanguage);
  };

  if (!isClient) {
    return (
      <LanguageContext.Provider value={{ language: 'en', toggleLanguage, translations }}>
        {children}
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, translations }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
