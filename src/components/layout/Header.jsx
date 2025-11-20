'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { useTranslation } from '@/hooks/useTranslation';
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

export const Header = () => {
  const { language, toggleLanguage } = useLanguage();
  const { t } = useTranslation();
  const [isLoginDropdownOpen, setIsLoginDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsLoginDropdownOpen(false);
      }
    };

    if (isLoginDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLoginDropdownOpen]);

  return (
    <header className="w-full">
      {/* Top Green Bar */}
      <div className="bg-[#0d7332] text-white py-2">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-xs md:text-sm">
            <span className="font-medium">{t('header.government')}</span>
            <div className="flex items-center gap-2 md:gap-4">
              {/* Login Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-[#1b9849] h-7 md:h-8 px-2 md:px-3 flex items-center gap-1 text-xs md:text-sm"
                  onClick={() => setIsLoginDropdownOpen(!isLoginDropdownOpen)}
                >
                  {t('header.login')}
                  <ChevronDown className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
                
                {/* Dropdown Menu */}
                {isLoginDropdownOpen && (
                  <div className="absolute right-0 mt-1 w-44 md:w-48 bg-white text-gray-900 rounded-md shadow-lg z-50 border border-gray-200">
                    <Link
                      href="/login/admin"
                      className="block px-4 py-2.5 md:py-3 hover:bg-gray-100 transition-colors text-xs md:text-sm font-medium border-b border-gray-200"
                      onClick={() => setIsLoginDropdownOpen(false)}
                    >
                      {t('header.adminLogin')}
                    </Link>
                    <Link
                      href="/login/editor"
                      className="block px-4 py-2.5 md:py-3 hover:bg-gray-100 transition-colors text-xs md:text-sm font-medium"
                      onClick={() => setIsLoginDropdownOpen(false)}
                    >
                      {t('header.editorLogin')}
                    </Link>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggleLanguage()}
                className="font-semibold hover:opacity-80 transition-opacity text-white cursor-pointer text-xs md:text-sm"
                aria-label="Toggle Language"
              >
                {language === 'en' ? t('header.marathi') : t('header.english')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-3 md:py-4">
          {/* Mobile Layout */}
          <div className="flex md:hidden items-center justify-between gap-3">
            {/* Left - Emblem */}
            <div className="flex-shrink-0">
              <div className="h-12 w-12 flex items-center justify-center">
                <Image
                  src="/images/emblem.png"
                  alt="Government Emblem"
                  width={48}
                  height={48}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
            </div>

            {/* Center - Department Name */}
            <div className="flex-1 text-center px-2">
              <h1 className="text-xs font-bold text-gray-900 leading-tight">
                {t('header.departmentName')}
              </h1>
              <p className="text-[10px] text-gray-600 mt-0.5 leading-tight">
                {t('header.governmentSubtitle')}
              </p>
            </div>

            {/* Right - Two Logos */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="h-12 w-12 flex items-center justify-center">
                <Image
                  src="/images/logo1.png"
                  alt="ATMA Logo"
                  width={48}
                  height={48}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="h-12 w-12 flex items-center justify-center">
                <Image
                  src="/images/logo2.png"
                  alt="Agriculture Logo"
                  width={48}
                  height={48}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden md:flex items-center justify-between gap-4">
            {/* Left - Emblem */}
            <div className="flex items-center flex-shrink-0">
              <div className="h-16 w-16 lg:h-20 lg:w-20 flex items-center justify-center">
                <Image
                  src="/images/emblem.png"
                  alt="Government Emblem"
                  width={80}
                  height={80}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
            </div>

            {/* Center - Department Name */}
            <div className="text-center flex-1 px-4">
              <h1 className="text-2xl lg:text-4xl font-bold text-gray-900">
                {t('header.departmentName')}
              </h1>
              <p className="text-sm lg:text-base text-gray-600 mt-1">
                {t('header.governmentSubtitle')}
              </p>
            </div>

            {/* Right - Logos */}
            <div className="flex items-center gap-2 lg:gap-3 flex-shrink-0">
              <div className="h-16 w-16 lg:h-20 lg:w-20 flex items-center justify-center">
                <Image
                  src="/images/logo1.png"
                  alt="ATMA Logo"
                  width={80}
                  height={80}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="h-16 w-16 lg:h-20 lg:w-20 flex items-center justify-center">
                <Image
                  src="/images/logo2.png"
                  alt="Agriculture Logo"
                  width={80}
                  height={80}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};