'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

const navigationConfig = [
  { key: 'navigation.home', path: '/' },
  { key: 'navigation.about', path: '/about' },
  { key: 'navigation.administration', path: '/administration' },
  { key: 'navigation.eGovernance', path: '/e-governance' },
  { key: 'navigation.mahaDBT', path: 'https://mahadbt.maharashtra.gov.in/farmer/Agrilogin/Agrilogin', external: true },
  { key: 'navigation.documents', path: '/documents' },
  { key: 'navigation.schemes', path: '/schemes' },
  { key: 'navigation.gallery', path: '/gallery' },
  { key: 'navigation.contact', path: '/contact' },
];

export const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <nav className="bg-[#0d7332] text-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center justify-center py-0">
          <div className="flex items-center flex-wrap justify-center">
            {navigationConfig.map((item, index) => (
              item.external ? (
                <a
                  key={index}
                  href={item.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 hover:bg-[#1b9849] transition-colors text-sm font-medium whitespace-nowrap border-r border-white/20 last:border-r-0"
                >
                  {t(item.key)}
                </a>
              ) : (
                <Link
                  key={index}
                  href={item.path}
                  className="px-4 py-3 hover:bg-[#1b9849] transition-colors text-sm font-medium whitespace-nowrap border-r border-white/20 last:border-r-0"
                >
                  {t(item.key)}
                </Link>
              )
            ))}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden flex items-center justify-between py-3">
          <span className="font-semibold text-sm">{t('navigation.home')}</span>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-[#1b9849] rounded transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden pb-4 border-t border-white/20">
            {navigationConfig.map((item, index) => (
              item.external ? (
                <a
                  key={index}
                  href={item.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-4 py-3 hover:bg-[#1b9849] transition-colors text-sm font-medium border-b border-white/20"
                >
                  {t(item.key)}
                </a>
              ) : (
                <Link
                  key={index}
                  href={item.path}
                  className="block px-4 py-3 hover:bg-[#1b9849] transition-colors text-sm font-medium border-b border-white/20"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t(item.key)}
                </Link>
              )
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};
