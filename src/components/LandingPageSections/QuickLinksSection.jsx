'use client';

import { FileText, Calendar, Book, Phone } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/hooks/useTranslation';

export const QuickLinksSection = () => {
  const { t } = useTranslation();

  const links = [
    {
      icon: FileText,
      label: t('home.viewAllSchemes'),
      path: '/page/schemes',
      color: 'bg-[rgb(13,115,50)]'
    },
    {
      icon: Calendar,
      label: t('home.trainingCalendar'),
      path: '/page/training',
      color: 'bg-[rgb(76,174,79)]'
    },
    {
      icon: Book,
      label: t('home.fpoRegistration'),
      path: '/page/fpo',
      color: 'bg-[rgb(27,152,73)]'
    },
    {
      icon: Phone,
      label: t('home.contactUs'),
      path: '/page/contact',
      color: 'bg-[rgb(206,172,120)]'
    }
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          {t('home.quickLinks')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {links.map((link, index) => {
            const Icon = link.icon;
            return (
              <Link
                key={index}
                href={link.path}
                className={`${link.color} text-white h-auto py-6  hover:shadow-lg transition-shadow text-center group`}
              >
                <div className="flex flex-col items-center gap-4">
                  <Icon className="w-8 h-8" />
                  <span className="text-lg font-semibold block">
                    {link.label}
                  </span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
