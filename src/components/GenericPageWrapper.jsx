'use client';

import { useTranslation } from '@/hooks/useTranslation';
import { GenericPageContent } from '@/components/GenericPageContent';

export function GenericPageWrapper({ pageData, translationKey }) {
  const { t } = useTranslation();
  
  if (!pageData) {
    return (
      <main className="flex-1">
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('pages.pageNotFound')}</h1>
              <p className="text-gray-600">{t('pages.pageNotCreated')}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  // Extract the key name (e.g., 'pages.about' -> 'about')
  const keyName = translationKey?.split('.')[1] || '';
  const displayTitle = t(`pages.${keyName}`);

  return (
    <main className="flex-1">
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                {displayTitle}
              </h1>
              {pageData.description && (
                <p className="text-lg text-gray-600">
                  {pageData.description}
                </p>
              )}
            </div>
            <GenericPageContent content={pageData.content} />
          </div>
        </div>
      </section>
    </main>
  );
}
