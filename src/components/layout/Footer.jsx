'use client';

import { useState, useEffect } from 'react';
import { Mail, Phone, ExternalLink } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useLanguage } from '@/context/LanguageContext';

export const Footer = () => {
  const [visitorCount, setVisitorCount] = useState(0);
  const { t } = useTranslation();
  const { language } = useLanguage();

  useEffect(() => {
    const storedCount = localStorage.getItem('visitorCount');
    let currentCount = storedCount ? parseInt(storedCount) : 0;
    
    const lastVisit = localStorage.getItem('lastVisit');
    const now = new Date().getTime();
    
    if (!lastVisit || now - parseInt(lastVisit) > 30 * 60 * 1000) {
      currentCount += 1;
      localStorage.setItem('visitorCount', currentCount.toString());
      localStorage.setItem('lastVisit', now.toString());
    }
    
    setVisitorCount(currentCount);
  }, []);

  const formatNumber = (str) => {
    if (language === 'mr') {
      // Convert to Devanagari numerals
      const marathiDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
      return str.toString().split('').map(char => {
        if (/\d/.test(char)) {
          return marathiDigits[parseInt(char)];
        }
        return char; // Keep non-numeric characters like dashes
      }).join('');
    }
    // Format phone number for English (add dashes)
    if (str === '02162226822') {
      return '0216-2226822';
    }
    return str.toString();
  };

  return (
    <footer className="bg-[#0d7332] text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Address */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t('footer.address')}</h3>
            <div className="space-y-2">
              <p className="text-sm leading-relaxed">
                {t('footer.addressLine1')}<br />
                {t('footer.addressLine2')}<br />
                {t('footer.addressLine3')}<br />
                {t('footer.addressLine4')}<br />
                {t('footer.addressLine5')}
              </p>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t('footer.contact')}</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" />
                <span className="text-sm">{formatNumber('02162226822')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-sm break-all">atmasatara@rediffmail.com</span>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t('footer.usefulLinks')}</h3>
            <ul className="space-y-2">
              <li>
                <a href="/contact" className="text-sm hover:underline transition-all flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  {t('footer.contactUs')}
                </a>
              </li>
              <li>
                <a href="/rti" className="text-sm hover:underline transition-all flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  {t('footer.rti')}
                </a>
              </li>
              <li>
                <a href="/citizen-charter" className="text-sm hover:underline transition-all flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  {t('footer.citizenCharter')}
                </a>
              </li>
              <li>
                <a href="/privacy" className="text-sm hover:underline transition-all flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  {t('footer.privacyPolicy')}
                </a>
              </li>
              <li>
                <a href="/sitemap" className="text-sm hover:underline transition-all flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  {t('footer.sitemap')}
                </a>
              </li>
            </ul>
          </div>

          {/* Visitor Information */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t('footer.visitorInfo')}</h3>
            <div className="space-y-2 text-sm">
              <p>{t('footer.lastReviewed')}: {formatNumber('15-09-2025')}</p>
              <p>{t('footer.totalVisitors')}: {formatNumber(visitorCount)}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-4">
          <div className="text-center text-sm space-y-1">
            <p>© 2025 Government of Maharashtra • All Rights Reserved – ATMA Satara</p>
            <p>
              Powered by{' '}
              <a 
                href="https://www.shristech.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-semibold hover:underline"
              >
                Shris Tech
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
