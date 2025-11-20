'use client';

import { useTranslation } from '@/hooks/useTranslation';
import { GalleryImage } from '@/components/GalleryImage';

export function GalleryPageContent({ galleryData }) {
  const { t } = useTranslation();
  const gallerySections = galleryData.sections || [];

  return (
    <main className="flex-1">
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                {t('gallery.title')}
              </h1>
              <p className="text-lg text-gray-600">
                {t('gallery.description')}
              </p>
            </div>

            {gallerySections.length > 0 ? (
              <div className="space-y-12">
                {gallerySections.map((section, idx) => (
                  <div key={idx} className="border-b border-gray-200 pb-8 last:border-b-0">
                    {section.title && (
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">{section.title}</h2>
                    )}
                    
                    {section.type === 'gallery' && section.images && section.images.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {section.images.map((image, imgIdx) => (
                          image && (
                            <GalleryImage
                              key={imgIdx}
                              image={image}
                              altText={`Gallery image ${imgIdx + 1}`}
                            />
                          )
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">{t('gallery.noImages')}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
