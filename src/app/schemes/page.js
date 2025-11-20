import { Header } from '@/components/layout/Header'
import { Navigation } from '@/components/layout/Navigation'
import { Footer } from '@/components/layout/Footer'
import { supabase } from '@/lib/supabase'
import { SchemesPageContent } from '@/components/SchemesPageContent'

export const revalidate = 3600

// Fetch schemes from database
async function getSchemesData() {
  try {
    const { data, error } = await supabase
      .from('landing_pages')
      .select('content')
      .eq('slug', 'schemes')
      .eq('status', 'published')
      .is('parent_version_id', null)
      .single()

    if (error || !data) {
      console.log('No schemes data found')
      return { schemes: [] }
    }

    return data.content || { schemes: [] }
  } catch (err) {
    console.error('Error fetching schemes:', err)
    return { schemes: [] }
  }
}

export default async function SchemesPage() {
  const schemesData = await getSchemesData()

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <Navigation />
      <SchemesPageContent schemesData={schemesData} />
      <Footer />
    </div>
  )
}
