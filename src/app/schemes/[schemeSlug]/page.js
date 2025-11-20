'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Navigation } from '@/components/layout/Navigation'
import { Footer } from '@/components/layout/Footer'

export default function SchemeDetailPage() {
  const params = useParams()
  const schemeSlug = params?.schemeSlug
  const [scheme, setScheme] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchScheme = async () => {
      try {
        const { data, error } = await supabase
          .from('landing_pages')
          .select('content')
          .eq('slug', 'schemes')
          .eq('status', 'published')
          .is('parent_version_id', null)
          .single()

        if (error || !data) {
          setLoading(false)
          return
        }

        const schemesData = data.content.schemes || []
        const found = schemesData.find(s => s.slug === schemeSlug)
        setScheme(found)
      } catch (err) {
        console.error('Error fetching scheme:', err)
      } finally {
        setLoading(false)
      }
    }

    if (schemeSlug) {
      fetchScheme()
    }
  }, [schemeSlug])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!scheme) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <Navigation />
        <main className="flex-1">
          <section className="py-12">
            <div className="container mx-auto px-4 text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Scheme Not Found</h1>
              <p className="text-gray-600 mb-6">The scheme you're looking for doesn't exist.</p>
              <Link href="/schemes" className="text-green-600 hover:text-green-700 font-medium">
                Back to Schemes
              </Link>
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
            <div className="max-w-5xl mx-auto">
              <Link href="/schemes" className="inline-flex items-center text-green-600 hover:text-green-700 mb-6">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Schemes
              </Link>

              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="border-b border-gray-200 bg-green-50 p-8">
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                    {scheme.title}
                  </h1>
                  <div className="flex items-center text-sm text-gray-600">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Last Updated: {scheme.lastUpdated || 'N/A'}
                  </div>
                </div>

                <div className="p-8 md:p-12">
                  {/* About Scheme */}
                  <div className="mb-10">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">About the Scheme</h2>
                    <p className="text-gray-700 leading-relaxed text-lg">
                      {scheme.description}
                    </p>
                  </div>

                  {/* Objectives */}
                  {scheme.objectives && scheme.objectives.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">Objectives</h2>
                      <ul className="space-y-3">
                        {scheme.objectives.map((obj, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span className="text-green-600 font-bold mt-1">•</span>
                            <span className="text-gray-700">{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Eligibility */}
                  {scheme.eligibility && scheme.eligibility.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">Eligibility</h2>
                      <ul className="space-y-3">
                        {scheme.eligibility.map((elig, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span className="text-green-600 font-bold mt-1">•</span>
                            <span className="text-gray-700">{elig}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Benefits */}
                  {scheme.benefits && scheme.benefits.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">Benefits</h2>
                      <ul className="space-y-3">
                        {scheme.benefits.map((benefit, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span className="text-green-600 font-bold mt-1">•</span>
                            <span className="text-gray-700">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Documents */}
                  {scheme.documents && scheme.documents.length > 0 && (
                    <div className="border-t border-gray-200 pt-8 mb-10">
                      <h2 className="text-2xl font-bold text-gray-900 mb-4">Documents</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {scheme.documents.map((doc, idx) => (
                          <a
                            key={idx}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-500 transition group"
                          >
                            <svg className="w-5 h-5 text-gray-400 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <div>
                              <p className="font-medium text-gray-900 group-hover:text-green-600">{doc.name}</p>
                              <p className="text-sm text-gray-500">{doc.type || 'Document'}</p>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contact Info */}
                  {scheme.contactInfo && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                      <h3 className="font-bold text-gray-900 mb-2">Contact Information</h3>
                      <p className="text-gray-700 mb-3">For more information about this scheme, please contact:</p>
                      <p className="text-gray-900 font-medium whitespace-pre-line">{scheme.contactInfo}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
