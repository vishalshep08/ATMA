import { Header } from '@/components/layout/Header'
import { Navigation } from '@/components/layout/Navigation'
import { Footer } from '@/components/layout/Footer'
import { supabase } from '@/lib/supabase'
import { GalleryPageContent } from '@/components/GalleryPageContent'

export const revalidate = 3600

// Fetch gallery data from database
async function getGalleryData() {
  try {
    const { data, error } = await supabase
      .from('landing_pages')
      .select('content')
      .eq('slug', 'gallery')
      .eq('status', 'published')
      .is('parent_version_id', null)
      .single()

    if (error || !data) {
      console.log('No gallery data found')
      return { sections: [] }
    }

    return data.content || { sections: [] }
  } catch (err) {
    console.error('Error fetching gallery:', err)
    return { sections: [] }
  }
}

export default async function GalleryPage() {
  const galleryData = await getGalleryData()

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <Navigation />
      <GalleryPageContent galleryData={galleryData} />
      <Footer />
    </div>
  )
}
