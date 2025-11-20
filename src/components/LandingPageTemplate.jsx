import { Carousel } from '@/components/LandingPageSections/Carousel'
import { NewsTicker } from '@/components/LandingPageSections/NewsTicker'
import { IntroSection } from '@/components/LandingPageSections/IntroSection'
import { AboutSection } from '@/components/LandingPageSections/AboutSection'
import { StatsSection } from '@/components/LandingPageSections/StatsSection'
import { ServicesSection } from '@/components/LandingPageSections/ServicesSection'
import { QuickLinksSection } from '@/components/LandingPageSections/QuickLinksSection'
import { SchemeCards } from '@/components/LandingPageSections/SchemeCards'

export const metadata = {
  title: 'Home | Government Agriculture Department',
  description: 'Welcome to the Government Agriculture Department CMS',
}

export default function LandingPageTemplate({ content }) {
  // If content is provided from CMS, use it; otherwise use default structure
  if (content?.sections?.length > 0) {
    return (
      <div className="min-h-screen">
        {content.sections.map((section, idx) => (
          <section key={idx} className="py-12 bg-white">
            <div className="container mx-auto px-4">
              {section.title && (
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
                  {section.title}
                </h2>
              )}
              {section.content && (
                <div className="text-base text-gray-700 leading-relaxed">
                  {section.content}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    )
  }

  // Default template with all home sections
  return (
    <div className="min-h-screen">
      <Carousel />
      <NewsTicker />
      <IntroSection />
      <AboutSection />
      <StatsSection />
      <ServicesSection />
      <QuickLinksSection />
      <SchemeCards />
    </div>
  );
}
