'use client'

import { useTranslation } from '@/hooks/useTranslation'
import { IntroSection } from '@/components/LandingPageSections/IntroSection'

export function DynamicIntroSection({ intro }) {
  const { t, language } = useTranslation()

  if (!intro || (!intro.image_url && !intro.body)) {
    return <IntroSection />
  }

  // Support both direct text and translation keys
  const getBodyContent = () => {
    if (!intro.body) return ''
    
    // Check if body is a translation key (starts with 'home.')
    if (typeof intro.body === 'string' && intro.body.startsWith('home.')) {
      return t(intro.body)
    }
    
    // Check if body has different translations for each language
    if (typeof intro.body === 'object') {
      return intro.body[language] || intro.body.en || ''
    }
    
    return intro.body
  }

  return (
    <section className="py-12 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
          {t('home.introduction')}
        </h2>
        <div className="grid md:grid-cols-2  gap-8">
          {intro.image_url && (
            <div className="flex items-start justify-start">
              <img
                src={intro.image_url}
                alt={t('home.introduction')}
                className="w-full h-auto max-h-[250px] object-contain"
                onError={(e) => {
                  e.target.style.display = 'none'
                }}
              />
            </div>
          )}
          <div>
            {intro.body && (
              <div 
                className="text-base text-foreground leading-relaxed text-justify"
                dangerouslySetInnerHTML={{ __html: getBodyContent() }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
