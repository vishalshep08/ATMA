import { Header } from '@/components/layout/Header'
import { Navigation } from '@/components/layout/Navigation'
import { Footer } from '@/components/layout/Footer'
import { supabase } from '@/lib/supabase'
import { GenericPageContent } from '@/components/GenericPageContent'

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

function GenericPage({ title, slug, pageData }) {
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
      <main className="flex-1">
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8 md:p-12">
              <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                  {pageData.title}
                </h1>
                {pageData.description && (
                  <p className="text-lg text-gray-600">
                    {pageData.description}
                  </p>
                )}
              </div>
              <GenericPageContent content={pageData.content} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default GenericPage;
