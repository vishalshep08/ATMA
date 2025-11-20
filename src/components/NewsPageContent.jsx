'use client';

import { useTranslation } from '@/hooks/useTranslation';
import { NewsArticleCard } from '@/components/NewsArticleCard';

export function NewsPageContent({ newsData }) {
  const { t } = useTranslation();

  return (
    <main className="flex-1">
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                {t('news.title')}
              </h1>
              <p className="text-lg text-gray-600">
                {t('news.description')}
              </p>
            </div>

            <div className="space-y-3">
              {newsData.articles && newsData.articles.length > 0 ? (
                newsData.articles.map((article, index) => (
                  <NewsArticleCard key={index} article={article} index={index} />
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">{t('news.noNews')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
