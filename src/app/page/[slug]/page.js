import { supabase } from '../../../lib/supabase'
import HTMLDisplay from '@/components/HTMLDisplay'
import OptimizedImage from '@/components/OptimizedImage'
import Link from 'next/link'

export const revalidate = 3600 // Revalidate every hour

export async function generateMetadata({ params }) {
  const { slug } = params
  const { data: page } = await supabase
    .from('landing_pages')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (!page) {
    return {
      title: 'Page Not Found',
      description: 'The page you are looking for does not exist',
    }
  }

  return {
    title: page.title,
    description: page.description,
  }
}

export async function generateStaticParams() {
  const { data: pages } = await supabase
    .from('landing_pages')
    .select('slug')
    .eq('status', 'published')
    .is('parent_version_id', null) // Only original published versions

  return (pages || []).map((page) => ({
    slug: page.slug,
  }))
}

async function getPageBySlug(slug) {
  try {
    const { data, error } = await supabase
      .from('landing_pages')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .is('parent_version_id', null) // Only original published versions
      .single()

    if (error || !data) {
      throw new Error('Page not found')
    }
    return data
  } catch (err) {
    // Fallback: if parent_version_id column doesn't exist, query without it
    if (err?.message?.includes('parent_version_id')) {
      const { data: fallbackData, error: fallbackError } = await supabase
        .from('landing_pages')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .single()
      
      if (fallbackError || !fallbackData) {
        throw new Error('Page not found')
      }
      return fallbackData
    }
    throw err
  }
}

export default async function LandingPageDetail({ params }) {
  const { slug } = params
  
  let page
  try {
    page = await getPageBySlug(slug)
  } catch (error) {
    return (
      <div className="min-h-screen bg-white">
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              <Link href="/">Gov CMS</Link>
            </h1>
            <div className="flex gap-6">
              <Link href="/admin/dashboard" className="text-indigo-600 hover:text-indigo-700 text-sm">
                Admin
              </Link>
              <Link href="/editor/dashboard" className="text-indigo-600 hover:text-indigo-700 text-sm">
                Editor
              </Link>
            </div>
          </div>
        </header>
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Page Not Found</h2>
          <p className="text-gray-600 mb-6">The page you are looking for does not exist.</p>
          <Link href="/" className="text-indigo-600 hover:text-indigo-700">
            ← Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">
            <Link href="/">Gov CMS</Link>
          </h1>
          <div className="flex gap-6">
            <Link href="/admin/dashboard" className="text-indigo-600 hover:text-indigo-700 text-sm">
              Admin
            </Link>
            <Link href="/editor/dashboard" className="text-indigo-600 hover:text-indigo-700 text-sm">
              Editor
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-linear-to-r from-indigo-600 to-purple-600 text-white py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold mb-4">{page.title}</h2>
          <p className="text-xl text-indigo-100">{page.description}</p>
        </div>
      </section>

      {/* Page Content */}
      {page.content?.sections && (
        <section className="max-w-6xl mx-auto px-4 py-12">
          {page.content.sections.map((section, idx) => {
            const defaultPos = { x: 0, y: 0, width: 300, height: 200 }
            const pos = section.image_position || defaultPos

            return (
              <div key={idx} className="mb-12 pb-12 border-b last:border-b-0">
                {section.title && (
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{section.title}</h3>
                )}
                
                {/* Content with positioned image and text wrapping */}
                {section.image_url && section.body ? (
                  <div style={{ position: 'relative', display: 'block' }}>
                    <div
                      style={{
                        float: 'left',
                        width: `${pos.width}px`,
                        height: `${pos.height}px`,
                        marginRight: '20px',
                        marginBottom: '20px',
                        marginTop: `${pos.y}px`,
                        marginLeft: `${pos.x}px`,
                      }}
                      className="border border-gray-200 rounded-lg overflow-hidden"
                    >
                      <OptimizedImage
                        src={section.image_url}
                        alt={section.title || `Section ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <HTMLDisplay content={section.body} />
                    <div style={{ clear: 'both' }} />
                  </div>
                ) : section.body ? (
                  <HTMLDisplay content={section.body} />
                ) : null}
              </div>
            )
          })}
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>&copy; 2024 Gov CMS. All rights reserved.</p>
          <div className="flex gap-6 justify-center mt-4">
            <Link href="/" className="hover:text-indigo-400">
              Home
            </Link>
            <Link href="/login/admin" className="hover:text-indigo-400">
              Admin
            </Link>
            <Link href="/login/editor" className="hover:text-indigo-400">
              Editor
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
