import { Header } from '@/components/layout/Header'
import { Navigation } from '@/components/layout/Navigation'
import { Footer } from '@/components/layout/Footer'
import { supabase } from '@/lib/supabase'
import { GenericPageWrapper } from '@/components/GenericPageWrapper'

export const revalidate = 3600

async function getPageData(slug) {
  try {
    const { data, error } = await supabase
      .from('landing_pages')
      .select('content, title, description')
      .eq('slug', slug)
      .eq('status', 'published')
      .is('parent_version_id', null)
      .single()

    if (error || !data) {
      return null
    }

    return data
  } catch (err) {
    console.error('Error fetching page:', err)
    return null
  }
}

export async function generateMetadata({ params }) {
  const pageData = await getPageData('administration')
  return {
    title: pageData?.title || 'Administration',
    description: pageData?.description || 'Administration',
  }
}

export default async function AdministrationPage() {
  const pageData = await getPageData('administration')

  if (!pageData) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <Navigation />
        <main className="flex-1">
          <section className="py-12 bg-white">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">Page Not Found</h1>
                <p className="text-gray-600">This page hasn't been created yet.</p>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <Navigation />
      <GenericPageWrapper pageData={pageData} translationKey="pages.administration" />
      <Footer />
    </div>
  )
}