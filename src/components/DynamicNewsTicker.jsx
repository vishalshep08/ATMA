'use client'

import { useTranslation } from '@/hooks/useTranslation'
import { NewsTicker } from '@/components/LandingPageSections/NewsTicker'

export function DynamicNewsTicker({ items }) {
  const { t } = useTranslation()

  if (!items || items.length === 0) {
    return <NewsTicker />
  }

  return (
    <div className="bg-yellow-100 border-y border-gray-300 py-2.5">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-4 overflow-hidden">
          <span className="font-bold whitespace-nowrap text-gray-900 text-sm shrink-0">
            {t('home.news')}:
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="flex animate-slide">
              {[...items, ...items].map((item, index) => (
                <span key={index} className="mx-12 whitespace-nowrap text-gray-900 text-sm shrink-0">
                  {item} |
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
