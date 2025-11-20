import { Header } from '@/components/layout/Header'
import { Navigation } from '@/components/layout/Navigation'
import { Footer } from '@/components/layout/Footer'
import { Carousel } from '@/components/LandingPageSections/Carousel'
import { NewsTicker } from '@/components/LandingPageSections/NewsTicker'
import { IntroSection } from '@/components/LandingPageSections/IntroSection'
import { QuickLinksSection } from '@/components/LandingPageSections/QuickLinksSection'
import { DynamicCarousel } from '@/components/DynamicCarousel'
import { DynamicNewsTicker } from '@/components/DynamicNewsTicker'
import { DynamicIntroSection } from '@/components/DynamicIntroSection'
import { supabase } from '@/lib/supabase'

export const revalidate = 3600 // Revalidate every hour

export const metadata = {
  title: 'Home | Government Agriculture Department',
  description: 'Welcome to the Government Agriculture Department CMS',
}

// Fetch home page data from Supabase
async function getHomePageData() {
  try {
    const { data, error } = await supabase
      .from('landing_pages')
      .select('content')
      .eq('slug', 'home')
      .eq('status', 'published')
      .is('parent_version_id', null)
      .single()

    if (error || !data) {
      console.log('No home page data found, using defaults')
      return null
    }

    return data.content
  } catch (err) {
    console.error('Error fetching home page:', err)
    return null
  }
}

export default async function Home() {
  const homePageData = await getHomePageData()
  
  // Extract sections from database
  const carouselSection = homePageData?.sections?.find(s => s.type === 'carousel')
  const newsSection = homePageData?.sections?.find(s => s.type === 'news_ticker')
  const introSection = homePageData?.sections?.find(s => s.type === 'intro')

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Navigation />
      <main className="flex-1">
        <DynamicCarousel images={carouselSection?.images} />
        <DynamicNewsTicker items={newsSection?.items} />
        <DynamicIntroSection intro={introSection} />
        <QuickLinksSection />
      </main>
      <Footer />
    </div>
  )
}
