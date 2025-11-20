'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import RichTextEditor from '@/components/RichTextEditor';
import { Plus, X, ChevronDown } from 'lucide-react';

const SECTION_TYPES = {
  text: 'Text Section',
  carousel: 'Carousel (Images)',
  gallery: 'Gallery',
  intro: 'Introduction Section'
};

const PREDEFINED_PAGES = [
  { slug: 'about', title: 'About the Department', layout_type: 'generic' },
  { slug: 'administration', title: 'Administration', layout_type: 'generic' },
  { slug: 'e-governance', title: 'E-Governance', layout_type: 'generic' },
  { slug: 'documents', title: 'Documents', layout_type: 'generic' },
  { slug: 'gallery', title: 'Photo Gallery', layout_type: 'generic' },
  { slug: 'contact', title: 'Contact Us', layout_type: 'generic' },
  { slug: 'faq', title: 'FAQ', layout_type: 'generic' }
];

export default function GenericPagesEditor() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [showDropdown, setShowDropdown] = useState(true);
  
  const [pageData, setPageData] = useState({
    title: '',
    slug: '',
    description: '',
    layout_type: 'generic',
    content: { sections: [] }
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser();
        const userIdFromAuth = userData?.user?.id;

        if (!userIdFromAuth) {
          router.push('/login/editor');
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', userIdFromAuth)
          .single();

        if (profile?.role !== 'editor') {
          router.push('/login/editor');
          return;
        }

        setIsAuthorized(true);
        setUserId(userIdFromAuth);
        setLoading(false);
      } catch (err) {
        console.error('Auth check failed:', err);
        router.push('/login/editor');
      }
    };

    fetchUser();
  }, [router]);

  const selectPage = async (page) => {
    try {
      // Try to load existing page
      const { data: existingPage } = await supabase
        .from('landing_pages')
        .select('*')
        .eq('slug', page.slug)
        .eq('status', 'published')
        .is('parent_version_id', null)
        .single();

      if (existingPage) {
        setPageData({
          title: existingPage.title,
          slug: existingPage.slug,
          description: existingPage.description,
          layout_type: existingPage.layout_type,
          content: existingPage.content || { sections: [] }
        });
      } else {
        // Initialize new page with pre-defined data
        setPageData({
          title: page.title,
          slug: page.slug,
          description: '',
          layout_type: page.layout_type,
          content: { sections: [] }
        });
      }
      setShowDropdown(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const updateSection = (id, updates) => {
    setPageData(prev => ({
      ...prev,
      content: {
        sections: prev.content.sections.map(s => 
          s.id === id ? { ...s, ...updates } : s
        )
      }
    }));
  };

  const removeSection = (id) => {
    setPageData(prev => ({
      ...prev,
      content: {
        sections: prev.content.sections.filter(s => s.id !== id)
      }
    }));
  };

  const addSection = (type) => {
    const newId = Date.now().toString();
    const newSection = {
      id: newId,
      type,
      title: SECTION_TYPES[type],
      ...(type === 'carousel' && { images: [] }),
      ...(type === 'gallery' && { images: [] }),
      ...(type === 'intro' && { body: '', image_url: '' }),
      ...(type === 'text' && { body: '' })
    };

    setPageData(prev => ({
      ...prev,
      content: {
        sections: [...prev.content.sections, newSection]
      }
    }));
  };

  const handleSave = async (status) => {
    setSaving(true);
    setError('');

    try {
      // Check if a draft/pending version already exists
      const { data: existingPage } = await supabase
        .from('landing_pages')
        .select('id, status')
        .eq('slug', pageData.slug)
        .in('status', ['draft', 'pending_approval'])
        .single();

      if (existingPage) {
        // Update existing draft/pending version
        const { error: updateError } = await supabase
          .from('landing_pages')
          .update({
            title: pageData.title,
            description: pageData.description,
            layout_type: pageData.layout_type,
            content: pageData.content,
            status: status === 'save' ? 'draft' : 'pending_approval',
            updated_at: new Date().toISOString()
          })
          .eq('id', existingPage.id);

        if (updateError) throw updateError;
      } else {
        // Insert new version (first time or after approval)
        const { error: insertError } = await supabase
          .from('landing_pages')
          .insert([{
            title: pageData.title,
            slug: pageData.slug,
            description: pageData.description,
            layout_type: pageData.layout_type,
            content: pageData.content,
            status: status === 'save' ? 'draft' : 'pending_approval',
            editor_id: userId
          }]);

        if (insertError) throw insertError;
      }

      if (status === 'submit') {
        alert('Page submitted for approval');
      } else {
        alert('Page saved as draft');
      }
      
      router.push('/editor/dashboard');
    } catch (err) {
      setError(err.message);
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  const renderSectionEditor = (section) => {
    switch (section.type) {
      case 'carousel':
        return (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Carousel Images</label>
            <div className="space-y-2">
              {section.images?.map((img, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={img}
                    onChange={(e) => {
                      const newImages = [...section.images];
                      newImages[idx] = e.target.value;
                      updateSection(section.id, { images: newImages });
                    }}
                    placeholder="Image URL"
                    className="flex-1 px-3 py-2 border rounded text-sm"
                  />
                  <button
                    onClick={() => {
                      const newImages = section.images.filter((_, i) => i !== idx);
                      updateSection(section.id, { images: newImages });
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => updateSection(section.id, { images: [...(section.images || []), ''] })}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              + Add Image
            </button>
          </div>
        );

      case 'text':
        return (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
            <RichTextEditor
              value={section.body || ''}
              onChange={(value) => updateSection(section.id, { body: value })}
            />
          </div>
        );

      case 'intro':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
              <input
                type="text"
                value={section.image_url || ''}
                onChange={(e) => updateSection(section.id, { image_url: e.target.value })}
                placeholder="https://example.com/image.jpg"
                className="w-full px-3 py-2 border rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Body Text</label>
              <RichTextEditor
                value={section.body || ''}
                onChange={(value) => updateSection(section.id, { body: value })}
              />
            </div>
          </div>
        );

      case 'gallery':
        return (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Gallery Images</label>
            <div className="space-y-2">
              {section.images?.map((img, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={img}
                    onChange={(e) => {
                      const newImages = [...section.images];
                      newImages[idx] = e.target.value;
                      updateSection(section.id, { images: newImages });
                    }}
                    placeholder="Image URL"
                    className="flex-1 px-3 py-2 border rounded text-sm"
                  />
                  <button
                    onClick={() => {
                      const newImages = section.images.filter((_, i) => i !== idx);
                      updateSection(section.id, { images: newImages });
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => updateSection(section.id, { images: [...(section.images || []), ''] })}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              + Add Image
            </button>
          </div>
        );

      default:
        return <p className="text-gray-500 text-sm">Section type not implemented</p>;
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!isAuthorized) return <div className="p-8 text-center">Unauthorized</div>;

  // Show page selector dropdown
  if (showDropdown || !pageData.slug) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit a Page</h1>
            <p className="text-gray-600 mb-8">Select which page you'd like to edit:</p>

            <div className="space-y-3">
              {PREDEFINED_PAGES.map(page => (
                <button
                  key={page.slug}
                  onClick={() => selectPage(page)}
                  className="w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">{page.title}</h3>
                      <p className="text-sm text-gray-500">/{page.slug}</p>
                    </div>
                    <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transform group-hover:rotate-180 transition" />
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => router.push('/editor/dashboard')}
              className="w-full mt-6 px-6 py-2 bg-gray-400 text-black rounded hover:bg-gray-500"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Page Title</p>
              <p className="text-lg font-bold text-gray-900">{pageData.title}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Slug (URL)</p>
              <p className="text-lg font-mono text-blue-600 font-bold">{pageData.slug}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Layout Type</p>
              <p className="text-lg font-bold text-gray-900 capitalize">{pageData.layout_type}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Sections</p>
              <p className="text-lg font-bold text-gray-900">{pageData.content.sections.length}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={pageData.description}
                onChange={(e) => setPageData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Page description (SEO)"
                className="w-full px-3 py-2 border rounded-lg text-sm"
                rows="2"
              />
            </div>
            <button
              onClick={() => setShowDropdown(true)}
              className="self-end px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Change Page
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded text-red-800">
                {error}
              </div>
            )}

            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Page Sections</h2>
              <div className="space-y-4">
                {pageData.content.sections.map((section) => (
                  <div key={section.id} className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900">{section.title}</h3>
                      <button
                        onClick={() => removeSection(section.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <div className="bg-white p-4 rounded">
                      {renderSectionEditor(section)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">Add New Section</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {Object.entries(SECTION_TYPES).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => addSection(key)}
                    className="p-3 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm font-medium"
                  >
                    + {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-8 border-t">
              <button
                onClick={() => handleSave('save')}
                disabled={saving}
                className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save as Draft'}
              </button>
              <button
                onClick={() => handleSave('submit')}
                disabled={saving}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                {saving ? 'Submitting...' : 'Submit for Approval'}
              </button>
              <button
                onClick={() => router.push('/editor/dashboard')}
                className="px-6 py-2 bg-gray-400 text-black rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden sticky top-8 h-fit">
            <div className="p-6 border-b bg-linear-to-r from-blue-50 to-purple-50">
              <h2 className="text-xl font-bold text-gray-900">Live Preview</h2>
              <p className="text-sm text-gray-600">See how your changes look</p>
            </div>

            <div className="overflow-y-auto max-h-[calc(100vh-200px)] p-4 space-y-4">
              {pageData.content.sections.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Add sections to see preview</p>
              ) : (
                pageData.content.sections.map(section => (
                  <div key={section.id} className="p-3 bg-gray-50 rounded border">
                    <p className="text-xs font-semibold text-gray-600 mb-2">{section.title}</p>
                    {section.type === 'text' && (
                      <p className="text-xs text-gray-700 line-clamp-2">{section.body?.replace(/<[^>]*>/g, '') || 'Empty'}</p>
                    )}
                    {section.type === 'carousel' && section.images?.length > 0 && (
                      <p className="text-xs text-gray-500">{section.images.length} images</p>
                    )}
                    {section.type === 'gallery' && section.images?.length > 0 && (
                      <p className="text-xs text-gray-500">{section.images.length} images</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">✓ {section.type.replace(/_/g, ' ')}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
