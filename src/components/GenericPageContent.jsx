'use client';

import { useState } from 'react';
import HTMLDisplay from '@/components/HTMLDisplay';
import { GenericImage } from '@/components/GenericImage';

export function GenericPageContent({ content }) {
  const sections = content?.sections || [];

  if (sections.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No content available</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {sections.map((section, idx) => (
        <div key={idx} className="pb-8 border-b border-gray-200 last:border-b-0">
          {section.title && (
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{section.title}</h2>
          )}

          {/* Intro Section */}
          {section.type === 'intro' && (
            <div className="space-y-4">
              {section.image_url && (
                <GenericImage src={section.image_url} alt={section.title || 'Image'} />
              )}
              {section.body && (
                <div className="prose prose-lg max-w-none text-gray-800">
                  <HTMLDisplay content={section.body} />
                </div>
              )}
            </div>
          )}

          {/* Text Section */}
          {section.type === 'text' && section.body && (
            <div className="prose prose-lg max-w-none text-gray-800">
              <HTMLDisplay content={section.body} />
            </div>
          )}

          {/* Carousel Section */}
          {section.type === 'carousel' && section.images && section.images.length > 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.images.map((img, imgIdx) => (
                  img && (
                    <GenericImage
                      key={imgIdx}
                      src={img}
                      alt={`${section.title || 'Image'} ${imgIdx + 1}`}
                    />
                  )
                ))}
              </div>
            </div>
          )}

          {/* Gallery Section */}
          {section.type === 'gallery' && section.images && section.images.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {section.images.map((img, imgIdx) => (
                img && (
                  <GenericImage
                    key={imgIdx}
                    src={img}
                    alt={`Gallery ${imgIdx + 1}`}
                    className="aspect-square"
                  />
                )
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
