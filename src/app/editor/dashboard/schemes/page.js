'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, ExternalLink } from 'lucide-react';

const PAGE_CONFIG = {
  title: 'Schemes',
  slug: 'schemes',
  layout_type: 'schemes',
  description: 'Government Agriculture Schemes'
};

export default function SchemesPageEditor() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userId, setUserId] = useState(null);
  
  const [schemes, setSchemes] = useState([]);
  const [newScheme, setNewScheme] = useState({
    title: '',
    titleEn: '',
    titleMr: '',
    link: '', // Single direct link
    links: [] // Array for multiple sub-category links
  });
  const [newLink, setNewLink] = useState({
    name: '',
    url: ''
  });
  const [linkType, setLinkType] = useState('single'); // 'single' or 'multiple'

  useEffect(() => {
    const fetchData = async () => {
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

        setUserId(userIdFromAuth);

        // Load schemes from database - try draft/pending first, then published
        let schemesList = [];
        
        // First check for draft/pending versions
        const { data: draftPage } = await supabase
          .from('landing_pages')
          .select('*')
          .eq('slug', PAGE_CONFIG.slug)
          .in('status', ['draft', 'pending_approval'])
          .single();

        if (draftPage && draftPage.content?.schemes) {
          schemesList = draftPage.content.schemes;
        } else {
          // If no draft, load from published
          const { data: publishedPage } = await supabase
            .from('landing_pages')
            .select('*')
            .eq('slug', PAGE_CONFIG.slug)
            .eq('status', 'published')
            .is('parent_version_id', null)
            .single();

          if (publishedPage && publishedPage.content?.schemes) {
            schemesList = publishedPage.content.schemes;
          }
        }

        setSchemes(schemesList);

        setLoading(false);
      } catch (err) {
        console.error('Error:', err);
        router.push('/login/editor');
      }
    };

    fetchData();
  }, [router]);

  const handleAddLink = () => {
    if (!newLink.name.trim() || !newLink.url.trim()) {
      setError('Link name and URL are required');
      return;
    }

    setNewScheme({
      ...newScheme,
      links: [...newScheme.links, { id: Date.now().toString(), name: newLink.name.trim(), url: newLink.url.trim() }]
    });
    setNewLink({ name: '', url: '' });
    setError('');
  };

  const handleRemoveLink = (linkId) => {
    setNewScheme({
      ...newScheme,
      links: newScheme.links.filter(l => l.id !== linkId)
    });
  };

  const handleAddScheme = async () => {
    if (!newScheme.title.trim()) {
      setError('Scheme name is required');
      return;
    }

    // Validate that either single link or multiple links are provided
    if (linkType === 'single' && !newScheme.link.trim()) {
      setError('Please add a link');
      return;
    }

    if (linkType === 'multiple' && newScheme.links.length === 0) {
      setError('Please add at least one sub-category link');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // Detect language of input
      const isMarathi = /[\u0900-\u097F]/.test(newScheme.title);
      
      // Create new scheme object
      const newSchemeObj = {
        id: Date.now().toString(),
        title: newScheme.title.trim(),
        ...(linkType === 'single' ? { link: newScheme.link.trim() } : { links: newScheme.links }), // Include appropriate link format
        slug: newScheme.title.toLowerCase().replace(/\s+/g, '-'),
        // Store both English and Marathi versions
        titleEn: isMarathi ? newScheme.title : newScheme.title.trim(),
        titleMr: isMarathi ? newScheme.title.trim() : newScheme.title,
        // For backward compatibility
        titleTranslations: {
          en: isMarathi ? newScheme.title : newScheme.title.trim(),
          mr: isMarathi ? newScheme.title.trim() : newScheme.title
        }
      };

      const updatedSchemes = [...schemes, newSchemeObj];

      // Check if there's an existing draft/pending version
      const { data: draftPages } = await supabase
        .from('landing_pages')
        .select('id')
        .eq('slug', PAGE_CONFIG.slug)
        .in('status', ['draft', 'pending_approval']);

      let draftPage = draftPages?.[0] || null;

      if (draftPage) {
        // Update existing draft
        const { error: updateError } = await supabase
          .from('landing_pages')
          .update({
            content: { schemes: updatedSchemes },
            updated_at: new Date().toISOString(),
            status: 'pending_approval'
          })
          .eq('id', draftPage.id);

        if (updateError) throw updateError;
      } else {
        // Find published page and create a new draft version
        const { data: publishedPages } = await supabase
          .from('landing_pages')
          .select('id')
          .eq('slug', PAGE_CONFIG.slug)
          .eq('status', 'published')
          .is('parent_version_id', null);

        let publishedPage = publishedPages?.[0] || null;

        if (publishedPage) {
          const { error: insertError } = await supabase
            .from('landing_pages')
            .insert({
              title: PAGE_CONFIG.title,
              slug: PAGE_CONFIG.slug,
              description: PAGE_CONFIG.description,
              layout_type: PAGE_CONFIG.layout_type,
              content: { schemes: updatedSchemes },
              status: 'pending_approval',
              editor_id: userId,
              parent_version_id: publishedPage.id
            });

          if (insertError) throw insertError;
        } else {
          // If no published page exists, create one with pending_approval status
          const { error: createError } = await supabase
            .from('landing_pages')
            .insert({
              title: PAGE_CONFIG.title,
              slug: PAGE_CONFIG.slug,
              description: PAGE_CONFIG.description,
              layout_type: PAGE_CONFIG.layout_type,
              content: { schemes: updatedSchemes },
              status: 'pending_approval',
              editor_id: userId
            });

          if (createError) throw createError;
        }
      }

      setSchemes(updatedSchemes);
      setNewScheme({ title: '', titleEn: '', titleMr: '', link: '', links: [] });
      setNewLink({ name: '', url: '' });
      setLinkType('single');
      setSuccess('Scheme added successfully! Awaiting admin approval...');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to add scheme');
      console.error('Add scheme error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteScheme = async (schemeId) => {
    if (!confirm('Are you sure you want to delete this scheme? This will require admin approval.')) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updatedSchemes = schemes.filter(s => s.id !== schemeId);

      // Check if there's an existing draft/pending version
      const { data: draftPages } = await supabase
        .from('landing_pages')
        .select('id')
        .eq('slug', PAGE_CONFIG.slug)
        .in('status', ['draft', 'pending_approval']);

      let draftPage = draftPages?.[0] || null;

      if (draftPage) {
        // Update existing draft
        const { error: updateError } = await supabase
          .from('landing_pages')
          .update({
            content: { schemes: updatedSchemes },
            updated_at: new Date().toISOString(),
            status: 'pending_approval'
          })
          .eq('id', draftPage.id);

        if (updateError) throw updateError;
      } else {
        // Find published page and create a new draft version
        const { data: publishedPages } = await supabase
          .from('landing_pages')
          .select('id')
          .eq('slug', PAGE_CONFIG.slug)
          .eq('status', 'published')
          .is('parent_version_id', null);

        let publishedPage = publishedPages?.[0] || null;

        if (publishedPage) {
          const { error: insertError } = await supabase
            .from('landing_pages')
            .insert({
              title: PAGE_CONFIG.title,
              slug: PAGE_CONFIG.slug,
              description: PAGE_CONFIG.description,
              layout_type: PAGE_CONFIG.layout_type,
              content: { schemes: updatedSchemes },
              status: 'pending_approval',
              editor_id: userId,
              parent_version_id: publishedPage.id
            });

          if (insertError) throw insertError;
        }
      }

      setSchemes(updatedSchemes);
      setSuccess('Scheme deletion submitted for approval!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete scheme');
      console.error('Delete error:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Manage Schemes</h1>
          <p className="text-muted-foreground mt-2">Add and manage scheme names with external links</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive rounded-lg text-destructive">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            {success}
          </div>
        )}

        {/* Add New Scheme Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-8 border">
          <h2 className="text-xl font-semibold mb-4">Add New Scheme</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Scheme Name / Title</label>
              <p className="text-xs text-muted-foreground mb-2">e.g., शेतकरी प्रशिक्षण/अभ्यास दौरे - आत्मा अंतर्गत</p>
              <input
                type="text"
                value={newScheme.title}
                onChange={(e) => setNewScheme({ ...newScheme, title: e.target.value })}
                placeholder="Enter scheme name in English or Marathi"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={saving}
              />
            </div>

            {/* Link Type Selection */}
            <div className="border-t pt-4">
              <label className="block text-sm font-medium mb-3">Link Type</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="linkType"
                    value="single"
                    checked={linkType === 'single'}
                    onChange={(e) => setLinkType(e.target.value)}
                    disabled={saving}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Single Direct Link</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="linkType"
                    value="multiple"
                    checked={linkType === 'multiple'}
                    onChange={(e) => setLinkType(e.target.value)}
                    disabled={saving}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Multiple Sub-categories</span>
                </label>
              </div>
            </div>

            {/* Single Link Section */}
            {linkType === 'single' && (
              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">Direct Link</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">Link / URL</label>
                  <input
                    type="url"
                    value={newScheme.link}
                    onChange={(e) => setNewScheme({ ...newScheme, link: e.target.value })}
                    placeholder="e.g., https://example.gov.in/scheme"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={saving}
                  />
                </div>
              </div>
            )}

            {/* Multiple Links Section */}
            {linkType === 'multiple' && (
              <div className="border-t pt-4">
                <h3 className="font-medium mb-3">Sub-categories / Links (अंतर्गत)</h3>
                
                <div className="space-y-3 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Sub-category Name</label>
                    <input
                      type="text"
                      value={newLink.name}
                      onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
                      placeholder="e.g., जिल्हा अंतर्गत / राज्यांतर्गत / आंतर राज्य"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Link / URL for this sub-category</label>
                    <input
                      type="url"
                      value={newLink.url}
                      onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                      placeholder="e.g., https://example.gov.in/scheme"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={saving}
                    />
                  </div>
                  <button
                    onClick={handleAddLink}
                    disabled={saving}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Add Link
                  </button>
                </div>

                {/* Display added links */}
                {newScheme.links.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium mb-3">Added Links ({newScheme.links.length})</h4>
                    <div className="space-y-2">
                      {newScheme.links.map((link) => (
                        <div key={link.id} className="flex items-center justify-between bg-white p-3 rounded border">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{link.name}</p>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:text-blue-800 truncate"
                            >
                              {link.url}
                            </a>
                          </div>
                          <button
                            onClick={() => handleRemoveLink(link.id)}
                            disabled={saving}
                            className="ml-2 p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handleAddScheme}
              disabled={saving}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" />
              {saving ? 'Adding...' : 'Add Scheme'}
            </button>
          </div>
        </div>

        {/* Schemes List */}
        <div className="bg-white rounded-lg shadow border">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Schemes List ({schemes.length})</h2>
          </div>
          <div className="divide-y">
            {schemes.length === 0 ? (
              <div className="px-6 py-8 text-center text-muted-foreground">
                No schemes added yet. Add your first scheme above.
              </div>
            ) : (
              schemes.map((scheme) => (
                <div key={scheme.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{scheme.title}</h3>
                      
                      {/* Display all links/sub-categories */}
                      {scheme.links && scheme.links.length > 0 ? (
                        <div className="mt-3 space-y-2">
                          {scheme.links.map((link) => (
                            <div key={link.id} className="ml-4 p-2 bg-gray-50 rounded border-l-2 border-blue-300">
                              <p className="text-sm font-medium text-gray-700">{link.name}</p>
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 truncate"
                              >
                                {link.url}
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            </div>
                          ))}
                        </div>
                      ) : scheme.link ? (
                        // Fallback for old single-link format
                        <a
                          href={scheme.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-2"
                        >
                          {scheme.link}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : null}
                    </div>
                    <button
                      onClick={() => handleDeleteScheme(scheme.id)}
                      disabled={saving}
                      className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 shrink-0"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Info Card */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">ℹ️ How it works:</h3>
          <ul className="text-sm text-blue-800 space-y-2">
            <li><strong>Option 1: Single Direct Link</strong>
              <ul className="ml-4 mt-1 space-y-1">
                <li>✓ Use for simple schemes with one link</li>
                <li>✓ Example: "PM Kissan Samman Nidhi" → https://pm-kisan.gov.in</li>
                <li>✓ Website displays: Title with clickable link</li>
              </ul>
            </li>
            <li><strong>Option 2: Multiple Sub-categories</strong>
              <ul className="ml-4 mt-1 space-y-1">
                <li>✓ Use for complex schemes with multiple sections</li>
                <li>✓ Example: शेतकरी प्रशिक्षण/अभ्यास दौरे - आत्मा अंतर्गत</li>
                <li>✓ Sub-links: जिल्हा अंतर्गत, राज्यांतर्गत, आंतर राज्य, राफअ अंतर्गत</li>
                <li>✓ Website displays: Title with all sub-links below</li>
              </ul>
            </li>
            <li>✓ Changes are submitted for admin approval before going live</li>
          </ul>
        </div>

       
      </div>
    </div>
  );
}
