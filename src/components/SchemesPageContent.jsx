'use client';

import { useState } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

export function SchemesPageContent({ schemesData }) {
  const { t, language } = useTranslation();
  const [expandedSchemeId, setExpandedSchemeId] = useState(null);

  // Get the correct language version of scheme title
  const getSchemeTitle = (scheme) => {
    // If scheme has separate language versions, use them
    if (scheme.titleEn && scheme.titleMr) {
      return language === 'mr' ? scheme.titleMr : scheme.titleEn;
    }
    
    // Fallback for backward compatibility
    if (scheme.titleTranslations && typeof scheme.titleTranslations === 'object') {
      return scheme.titleTranslations[language] || scheme.title;
    }
    
    return scheme.title;
  };

  const handleSchemeClick = (scheme) => {
    // If scheme has sub-links, toggle expansion
    if (scheme.links && scheme.links.length > 0) {
      setExpandedSchemeId(expandedSchemeId === scheme.id ? null : scheme.id);
    } else if (scheme.link) {
      // If scheme has single link, open it
      window.open(scheme.link, '_blank');
    }
  };

  return (
    <main className="flex-1">
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                {t('schemes.title')}
              </h1>
              <p className="text-lg text-gray-600">
                {t('schemes.description')}
              </p>
            </div>

            <div className="space-y-3">
              {schemesData.schemes && schemesData.schemes.length > 0 ? (
                schemesData.schemes.map((scheme, index) => {
                  const hasSubLinks = scheme.links && scheme.links.length > 0;
                  const hasLink = !!scheme.link;
                  const isExpanded = expandedSchemeId === scheme.id;

                  return (
                    <div key={scheme.id || index}>
                      {/* Main Scheme Title */}
                      <div
                        onClick={() => handleSchemeClick(scheme)}
                        className={`p-4 rounded-lg border transition-all ${
                          hasSubLinks || hasLink
                            ? 'border-gray-200 hover:border-blue-400 cursor-pointer hover:bg-blue-50'
                            : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-bold text-blue-600 hover:text-blue-800 transition-colors flex-1">
                            {getSchemeTitle(scheme)}
                          </h3>
                          {hasSubLinks && (
                            <div className="ml-2 text-blue-600">
                              {isExpanded ? (
                                <ChevronUp className="w-5 h-5" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </div>
                          )}
                          {hasLink && !hasSubLinks && (
                            <ExternalLink className="w-4 h-4 ml-2 text-gray-400" />
                          )}
                        </div>
                      </div>

                      {/* Sub-Links */}
                      {hasSubLinks && isExpanded && (
                        <div className="mt-2 ml-4 space-y-2 border-l-2 border-blue-300 pl-4">
                          {scheme.links.map((link) => (
                            <a
                              key={link.id}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block p-3 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-400 transition-all group"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-gray-700 group-hover:text-blue-700 font-medium text-sm">
                                  → {language === 'mr' ? (link.nameMr || link.name) : link.name}
                                </span>
                                <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                              </div>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">{t('schemes.noSchemes')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
