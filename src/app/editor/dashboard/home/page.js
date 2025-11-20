'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import RichTextEditor from '@/components/RichTextEditor';
import { Plus, X, Edit2 } from 'lucide-react';

const SECTION_TYPES = {
  carousel: 'Carousel (Images)',
  news_ticker: 'News Ticker',
  intro: 'Introduction Section'
};

export default function HomePageEditor() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  const [homePageData, setHomePageData] = useState({
    title: 'Home',
    slug: 'home',
    description: 'Government Agriculture Department Home Page',
    content: { sections: [] }
  });
  const [isExistingPage, setIsExistingPage] = useState(false);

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

        const { data: homePage } = await supabase
          .from('landing_pages')
          .select('*')
          .eq('slug', 'home')
          .eq('status', 'published')
          .is('parent_version_id', null)
          .single();

        if (homePage) {
          setHomePageData({
            title: homePage.title,
            slug: homePage.slug,
            description: homePage.description,
            content: homePage.content || { sections: [] }
          });
        }

        setLoading(false);
      } catch (err) {
        console.error('Auth check failed:', err);
        router.push('/login/editor');
      }
    };

    fetchUser();
  }, [router]);

  const addSection = (type) => {
    const newSection = {
      id: Date.now(),
      type,
      title: SECTION_TYPES[type]
    };

    switch (type) {
      case 'carousel':
        newSection.images = [];
        break;
      case 'news_ticker':
        newSection.items = [];
        break;
      case 'intro':
        newSection.body = '';
        newSection.image_url = '';
        break;
      default:
        break;
    }

    setHomePageData(prev => ({
      ...prev,
      content: {
        sections: [...prev.content.sections, newSection]
      }
    }));
  };

  const removeSection = (id) => {
    setHomePageData(prev => ({
      ...prev,
      content: {
        sections: prev.content.sections.filter(s => s.id !== id)
      }
    }));
  };

  const updateSection = (id, field, value) => {
    setHomePageData(prev => ({
      ...prev,
      content: {
        sections: prev.content.sections.map(s =>
          s.id === id ? { ...s, [field]: value } : s
        )
      }
    }));
  };

  const handleSave = async (action = 'save') => {
    setSaving(true);
    setError('');

    try {
      const pageData = {
        title: homePageData.title,
        slug: homePageData.slug,
        description: homePageData.description,
        content: homePageData.content,
        editor_id: userId,
        status: action === 'submit' ? 'pending_approval' : 'draft'
      };

      const { data: existingPage } = await supabase
        .from('landing_pages')
        .select('id')
        .eq('slug', 'home')
        .eq('status', 'published')
        .is('parent_version_id', null)
        .single();

      if (existingPage && action === 'submit') {
  
        pageData.parent_version_id = existingPage.id;
        const { error: err } = await supabase
          .from('landing_pages')
          .insert([pageData]);
        if (err) throw err;
      } else if (existingPage) {
      
        const { error: err } = await supabase
          .from('landing_pages')
          .update(pageData)
          .eq('id', existingPage.id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from('landing_pages')
          .insert([pageData]);
        if (err) throw err;
      }

      alert(action === 'submit' ? 'Changes submitted for approval!' : 'Changes saved as draft!');
      router.push('/editor/dashboard');
    } catch (err) {
      setError(err?.message || 'Error saving changes');
    } finally {
      setSaving(false);
    }
  };

  const renderSectionEditor = (section) => {
    switch (section.type) {
      case 'carousel':
        return (
          <div className="space-y-3">
            <label className="block text-sm font-medium">Carousel Images</label>
            {section.images?.map((img, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="url"
                  value={img}
                  onChange={(e) => {
                    const newImages = [...section.images];
                    newImages[idx] = e.target.value;
                    updateSection(section.id, 'images', newImages);
                  }}
                  placeholder="Image URL"
                  className="flex-1 px-3 py-2 border rounded text-black"
                />
                <button
                  onClick={() => {
                    const newImages = section.images.filter((_, i) => i !== idx);
                    updateSection(section.id, 'images', newImages);
                  }}
                  className="px-3 py-2 bg-red-500 text-white rounded"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const newImages = [...(section.images || []), ''];
                updateSection(section.id, 'images', newImages);
              }}
              className="px-3 py-2 bg-blue-500 text-white rounded text-sm flex items-center gap-2"
            >
              <Plus size={14} /> Add Image
            </button>
          </div>
        );

      case 'news_ticker':
        return (
          <div className="space-y-3">
            <label className="block text-sm font-medium">News Items</label>
            {section.items?.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newItems = [...section.items];
                    newItems[idx] = e.target.value;
                    updateSection(section.id, 'items', newItems);
                  }}
                  placeholder="News headline"
                  className="flex-1 px-3 py-2 border rounded text-black"
                />
                <button
                  onClick={() => {
                    const newItems = section.items.filter((_, i) => i !== idx);
                    updateSection(section.id, 'items', newItems);
                  }}
                  className="px-3 py-2 bg-red-500 text-white rounded"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const newItems = [...(section.items || []), ''];
                updateSection(section.id, 'items', newItems);
              }}
              className="px-3 py-2 bg-blue-500 text-white rounded text-sm flex items-center gap-2"
            >
              <Plus size={14} /> Add News
            </button>
          </div>
        );

      case 'intro':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-2">Introduction Image URL</label>
              <input
                type="url"
                value={section.image_url || ''}
                onChange={(e) => updateSection(section.id, 'image_url', e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-3 py-2 border rounded text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Introduction Text (English)</label>
              <RichTextEditor
                value={typeof section.body === 'object' ? (section.body?.en || '') : (section.body || '')}
                onChange={(html) => {
                  // Convert to bilingual format
                  const newBody = typeof section.body === 'object' 
                    ? { ...section.body, en: html }
                    : { en: html, mr: section.body || '' };
                  updateSection(section.id, 'body', newBody);
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Introduction Text (Marathi)</label>
              <RichTextEditor
                value={typeof section.body === 'object' ? (section.body?.mr || '') : ''}
                onChange={(html) => {
                  // Convert to bilingual format
                  const newBody = typeof section.body === 'object' 
                    ? { ...section.body, mr: html }
                    : { en: section.body || '', mr: html };
                  updateSection(section.id, 'body', newBody);
                }}
              />
            </div>
          </div>
        );

      default:
        return <p className="text-gray-500">Section type editor not yet implemented</p>;
    }
  };

  if (loading || !isAuthorized) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Home Page</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Editor Panel */}
          <div className="bg-white rounded-lg shadow p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded text-red-800">
                {error}
              </div>
            )}

     
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Page Sections</h2>
              <div className="space-y-4">
                {homePageData.content.sections.map((section) => (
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

            <div className="overflow-y-auto max-h-[calc(100vh-200px)]">
 
              {homePageData.content.sections.find(s => s.type === 'carousel')?.images?.length > 0 && (
                <div className="p-4 border-b">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Carousel</h3>
                  <div className="bg-gray-100 rounded h-32 overflow-hidden flex items-center justify-center">
                    <img
                      src={homePageData.content.sections.find(s => s.type === 'carousel').images[0]}
                      alt="Carousel preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22130%22%3E%3Crect fill=%22%23ddd%22 width=%22300%22 height=%22130%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 fill=%22%23999%22 font-size=%2214%22%3EImage Preview%3C/text%3E%3C/svg%3E'
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{homePageData.content.sections.find(s => s.type === 'carousel')?.images?.length} images</p>
                </div>
              )}

              {homePageData.content.sections.find(s => s.type === 'news_ticker')?.items?.length > 0 && (
                <div className="p-4 border-b">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">News Ticker</h3>
                  <div className="bg-yellow-50 rounded p-2 border border-yellow-200 space-y-1">
                    {homePageData.content.sections.find(s => s.type === 'news_ticker')?.items?.slice(0, 3).map((item, i) => (
                      <p key={i} className="text-xs text-yellow-900 truncate">📰 {item}</p>
                    ))}
                    {homePageData.content.sections.find(s => s.type === 'news_ticker')?.items?.length > 3 && (
                      <p className="text-xs text-yellow-700">+ {homePageData.content.sections.find(s => s.type === 'news_ticker')?.items?.length - 3} more items</p>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{homePageData.content.sections.find(s => s.type === 'news_ticker')?.items?.length} news items</p>
                </div>
              )}


              {homePageData.content.sections.find(s => s.type === 'intro') && (
                <div className="p-4 border-b">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Introduction</h3>
                  {homePageData.content.sections.find(s => s.type === 'intro')?.image_url && (
                    <div className="bg-gray-100 rounded h-24 overflow-hidden mb-2 flex items-center justify-center">
                      <img
                        src={homePageData.content.sections.find(s => s.type === 'intro').image_url}
                        alt="Intro preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22100%22%3E%3Crect fill=%22%23ddd%22 width=%22300%22 height=%22100%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 fill=%22%23999%22 font-size=%2212%22%3EImage%3C/text%3E%3C/svg%3E'
                        }}
                      />
                    </div>
                  )}
                  {homePageData.content.sections.find(s => s.type === 'intro')?.body && (
                    <p className="text-xs text-gray-700 line-clamp-2">
                      {(() => {
                        const intro = homePageData.content.sections.find(s => s.type === 'intro');
                        const body = intro.body;
                        // Handle both string and object formats
                        const bodyText = typeof body === 'string' ? body : (body?.en || body?.mr || '');
                        return bodyText.replace(/<[^>]*>/g, '');
                      })()}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">✓ Introduction configured</p>
                </div>
              )}

              {homePageData.content.sections.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  <p className="text-sm">Add sections to see preview</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
