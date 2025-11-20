'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { useTranslation } from '@/hooks/useTranslation';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

export const Header = () => {
  const { language, toggleLanguage } = useLanguage();
  const { t } = useTranslation();
  const [isLoginDropdownOpen, setIsLoginDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsLoginDropdownOpen(false);
    }
  };

  return (
    <header onClick={handleClickOutside}>
      {/* Top Green Bar */}
      <div className="bg-[#0d7332] text-white py-2">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{t('header.government')}</span>
            <div className="flex items-center gap-4">
              {/* Login Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-[#1b9849] h-8 px-3 flex items-center gap-1"
                  onClick={() => setIsLoginDropdownOpen(!isLoginDropdownOpen)}
                >
                  {t('header.login')}
                  <ChevronDown className="w-4 h-4" />
                </Button>
                
                {/* Dropdown Menu */}
                {isLoginDropdownOpen && (
                  <div className="absolute right-0 mt-1 w-48 bg-white text-gray-900 rounded-md shadow-lg z-50">
                    <Link
                      href="/login/admin"
                      className="block px-4 py-3 hover:bg-gray-100 transition-colors text-sm font-medium border-b border-gray-200"
                      onClick={() => setIsLoginDropdownOpen(false)}
                    >
                      {t('header.adminLogin')}
                    </Link>
                    <Link
                      href="/login/editor"
                      className="block px-4 py-3 hover:bg-gray-100 transition-colors text-sm font-medium"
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
                className="font-semibold hover:opacity-80 transition-opacity text-white cursor-pointer"
              >
                {language === 'en' ? t('header.marathi') : t('header.english')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Left - Emblem */}
            <div className="flex items-center shrink-0">
              <div className="h-16 w-16 md:h-20 md:w-20 flex items-center justify-center">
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
            <div className="text-center flex-1 px-2 md:px-4">
              <h1 className="text-base md:text-3xl lg:text-4xl  font-bold text-gray-900">
               {t('header.departmentName')}
              </h1>
              <p className="text-xs md:text-sm text-gray-600 mt-1">{t('header.governmentSubtitle')}</p>
            </div>

            {/* Right - Logos */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <div className="h-16 w-16 md:h-20 md:w-20 flex items-center justify-center">
                <Image
                  src="/images/logo1.png"
                  alt="ATMA Logo"
                  width={80}
                  height={80}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="h-16 w-16 md:h-20 md:w-20 flex items-center justify-center">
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
