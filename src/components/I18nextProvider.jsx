'use client';

import { useEffect } from 'react';
import i18n from '@/i18n';

export function I18nextProvider({ children }) {
  useEffect(() => {
    // Initialize i18next on client side
    if (!i18n.isInitialized) {
      i18n.init().catch((err) => console.error('i18n init error:', err));
    }
  }, []);

  return <>{children}</>;
}
