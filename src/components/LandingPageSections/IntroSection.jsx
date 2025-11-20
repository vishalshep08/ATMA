'use client';

import { useTranslation } from '@/hooks/useTranslation';

export const IntroSection = () => {
  const { t } = useTranslation();

  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
          {t('home.introduction')}
        </h2>
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div>
            <img
              src="https://images.unsplash.com/photo-1555532538-dcdbd01d3d56?w=600&h=400&fit=crop"
              alt={t('home.introduction')}
              className="w-full h-[300px] object-cover shadow-md"
            />
          </div>
          <div>
            <p className="text-base text-gray-700 leading-relaxed text-justify">
              {t('home.introductionText')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
