'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../../../../lib/supabase'
import { useRouter, useParams } from 'next/navigation'
import RichTextEditor from '@/components/RichTextEditor'
import HTMLDisplay from '@/components/HTMLDisplay'
import { ChevronDown } from 'lucide-react'

export default function EditorPageEditor() {
  const router = useRouter()
  const params = useParams()
  const pageId = params?.id === 'new' ? null : params?.id
  const previewContainerRef = useRef(null)
  

  const [draggingImage, setDraggingImage] = useState(null)
  const [resizingImage, setResizingImage] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    content: { sections: [], blogs: [], policies: [] },
  })
  const [loading, setLoading] = useState(!!pageId)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [userId, setUserId] = useState(null)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [imagePositions, setImagePositions] = useState({})

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser()
        const userIdFromAuth = userData?.user?.id

        if (!userIdFromAuth) {
          router.push('/login/editor')
          return
        }

        // Verify editor role
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', userIdFromAuth)
          .single()

        if (profileErr || profile?.role !== 'editor') {
          router.push('/login/editor')
          return
        }

        setIsAuthorized(true)
        setUserId(userIdFromAuth)

        if (pageId) {
          const { data, error: err } = await supabase
            .from('landing_pages')
            .select('*')
            .eq('id', pageId)
            .single()

          if (err) {
            setError(err.message)
          } else if (data) {
            setFormData({
              title: data.title,
              slug: data.slug,
              description: data.description,
              content: data.content || { sections: [], blogs: [], policies: [] },
            })
            const positions = {}
            data.content?.sections?.forEach(section => {
              if (section.image_position) {
                positions[section.id] = section.image_position
              }
            })
            setImagePositions(positions)
          }
        }
        setLoading(false)
      } catch (err) {
        console.error('Auth check failed:', err)
        router.push('/login/editor')
      }
    }

    fetchUser()
  }, [pageId, router])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const addSection = () => {
    const newId = Date.now()
    const newPos = { x: 0, y: 0, width: 300, height: 200 }
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        sections: [
          ...(prev.content?.sections || []),
          { 
            id: newId, 
            title: '', 
            body: '', 
            image_url: '',
            image_position: newPos
          }
        ]
      }
    }))
    setImagePositions(prev => ({
      ...prev,
      [newId]: newPos
    }))
  }

  const updateSection = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        sections: (prev.content?.sections || []).map(s =>
          s.id === id ? { 
            ...s, 
            [field]: value,
            ...(field === 'image_position' && { image_position: value })
          } : s
        )
      }
    }))
    if (field === 'image_position') {
      setImagePositions(prev => ({ ...prev, [id]: value }))
    }
  }

  const handleImageMouseDown = (e, sectionId) => {
    e.preventDefault()
    const startX = e.clientX
    const startY = e.clientY
    const currentPos = imagePositions[sectionId] || { x: 0, y: 0, width: 300, height: 200 }
    
    setDraggingImage({ 
      sectionId, 
      startX, 
      startY, 
      startPos: currentPos,
      currentPos: currentPos  
    })
  }

  const handleResizeMouseDown = (e, sectionId) => {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startY = e.clientY
    const currentPos = imagePositions[sectionId] || { x: 0, y: 0, width: 300, height: 200 }
    
    setResizingImage({ 
      sectionId, 
      startX, 
      startY, 
      startPos: currentPos,
      currentPos: currentPos  
    })
  }

  const handleMouseMove = (e) => {
    if (draggingImage) {
      const deltaX = e.clientX - draggingImage.startX
      const deltaY = e.clientY - draggingImage.startY
      const newPos = {
        ...draggingImage.startPos,
        x: draggingImage.startPos.x + deltaX,
        y: draggingImage.startPos.y + deltaY
      }
      
      setDraggingImage(prev => ({ ...prev, currentPos: newPos }))
    }
    
    if (resizingImage) {
      const deltaX = e.clientX - resizingImage.startX
      const deltaY = e.clientY - resizingImage.startY
      const newPos = {
        ...resizingImage.startPos,
        width: Math.max(100, resizingImage.startPos.width + deltaX),
        height: Math.max(100, resizingImage.startPos.height + deltaY)
      }
      setResizingImage(prev => ({ ...prev, currentPos: newPos }))
    }
  }

  const handleMouseUp = () => {
    if (draggingImage && draggingImage.currentPos) {
      const finalPos = draggingImage.currentPos
      const sectionId = draggingImage.sectionId
      
      setImagePositions(prev => ({ ...prev, [sectionId]: finalPos }))
      updateSection(sectionId, 'image_position', finalPos)
      setDraggingImage(null)
    } else if (draggingImage) {
      setDraggingImage(null)
    }

    if (resizingImage && resizingImage.currentPos) {
      const finalPos = resizingImage.currentPos
      const sectionId = resizingImage.sectionId

      setImagePositions(prev => ({ ...prev, [sectionId]: finalPos }))
      updateSection(sectionId, 'image_position', finalPos)
      setResizingImage(null)
    } else if (resizingImage) {
      setResizingImage(null)
    }
  }

  const removeSection = (id) => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        sections: (prev.content?.sections || []).filter(s => s.id !== id)
      }
    }))
    setImagePositions(prev => {
      const newPositions = { ...prev }
      delete newPositions[id]
      return newPositions
    })
  }

  const handleSave = async (action = 'save') => {
    setSaving(true)
    setError('')

    try {
      if (!formData.title.trim() || !formData.slug.trim()) {
        setError('Title and slug are required')
        setSaving(false)
        return
      }

      const pageData = {
        title: formData.title,
        slug: formData.slug.toLowerCase().replace(/\s+/g, '-'),
        description: formData.description,
        content: formData.content,
        editor_id: userId,
      }

      if (pageId && action === 'submit') {
        pageData.status = 'pending_approval'
        pageData.parent_version_id = pageId 
        const { data, error: err } = await supabase
          .from('landing_pages')
          .insert([pageData])

        if (err) {
          if (err.message?.includes('parent_version_id')) {
            delete pageData.parent_version_id
            const { error: retryErr } = await supabase
              .from('landing_pages')
              .insert([pageData])
            if (retryErr) throw retryErr
          } else {
            throw err
          }
        }

        await supabase.from('page_audit_log').insert([{
          page_id: pageId,
          action: 'edit_submitted',
          actor_id: userId,
          notes: 'New version submitted for approval'
        }])
      } else if (pageId && action === 'save') {
        pageData.status = 'draft'
        const { error: err } = await supabase
          .from('landing_pages')
          .update(pageData)
          .eq('id', pageId)

        if (err) throw err

        await supabase.from('page_audit_log').insert([{
          page_id: pageId,
          action: 'updated',
          actor_id: userId,
          notes: 'Saved as draft'
        }])
      } else {
        pageData.status = action === 'submit' ? 'pending_approval' : 'draft'
        
        const { error: err } = await supabase
          .from('landing_pages')
          .insert([pageData])

        if (err) throw err

        await supabase.from('page_audit_log').insert([{
          page_id: null,
          action: 'created',
          actor_id: userId,
          notes: `Created new page as ${pageData.status}`
        }])
      }

      router.push('/editor/dashboard')
    } catch (err) {
      setError(err?.message || err?.details || 'An error occurred while saving')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !isAuthorized) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {pageId ? 'Edit Page' : 'Create New Page'}
        </h1>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded text-red-800">
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Page Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Home, About Us, Services"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Page Slug *
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="e.g., home, about-us, services"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Short description for SEO"
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mt-8 pt-8 border-t">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Page Sections</h2>

              {(formData.content?.sections || []).map((section, idx) => {
                const pos = imagePositions[section.id] || { x: 0, y: 0, width: 300, height: 200 }
                
                if (section.type === 'carousel') {
                  return (
                    <div key={section.id} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium text-gray-900">Carousel Images</h3>
                        <button
                          onClick={() => removeSection(section.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="space-y-3">
                        {section.images?.map((img, imgIdx) => (
                          <div key={imgIdx} className="flex gap-2">
                            <input
                              type="url"
                              value={img}
                              onChange={(e) => {
                                const newImages = [...section.images]
                                newImages[imgIdx] = e.target.value
                                updateSection(section.id, 'images', newImages)
                              }}
                              placeholder="Image URL"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded text-black text-sm"
                            />
                            <button
                              onClick={() => {
                                const newImages = section.images.filter((_, i) => i !== imgIdx)
                                updateSection(section.id, 'images', newImages)
                              }}
                              className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            const newImages = [...(section.images || []), '']
                            updateSection(section.id, 'images', newImages)
                          }}
                          className="px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                        >
                          + Add Image
                        </button>
                      </div>
                    </div>
                  )
                }
                
                if (section.type === 'news_ticker') {
                  return (
                    <div key={section.id} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium text-gray-900">News Ticker</h3>
                        <button
                          onClick={() => removeSection(section.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="space-y-3">
                        {section.items?.map((item, itemIdx) => (
                          <div key={itemIdx} className="flex gap-2">
                            <input
                              type="text"
                              value={item}
                              onChange={(e) => {
                                const newItems = [...section.items]
                                newItems[itemIdx] = e.target.value
                                updateSection(section.id, 'items', newItems)
                              }}
                              placeholder="News headline"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded text-black text-sm"
                            />
                            <button
                              onClick={() => {
                                const newItems = section.items.filter((_, i) => i !== itemIdx)
                                updateSection(section.id, 'items', newItems)
                              }}
                              className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            const newItems = [...(section.items || []), '']
                            updateSection(section.id, 'items', newItems)
                          }}
                          className="px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                        >
                          + Add News
                        </button>
                      </div>
                    </div>
                  )
                }
                
                if (section.type === 'intro') {
                  return (
                    <div key={section.id} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium text-gray-900">Introduction Section</h3>
                        <button
                          onClick={() => removeSection(section.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-2">Image URL</label>
                          <input
                            type="url"
                            placeholder="https://example.com/image.jpg"
                            value={section.image_url || ''}
                            onChange={(e) => updateSection(section.id, 'image_url', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-black"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-2">Introduction Text</label>
                          <RichTextEditor
                            value={typeof section.body === 'object' ? (section.body?.en || '') : (section.body || '')}
                            onChange={(html) => updateSection(section.id, 'body', html)}
                          />
                        </div>
                      </div>
                    </div>
                  )
                }
                
                return (
                  <div key={section.id} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-medium text-gray-900">Section {idx + 1}</h3>
                      <button
                        onClick={() => removeSection(section.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-2">Section Title</label>
                        <input
                          type="text"
                          placeholder="Section Title"
                          value={section.title}
                          onChange={(e) => updateSection(section.id, 'title', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-black"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-2">
                          Section Body
                        </label>
                        <RichTextEditor
                          value={typeof section.body === 'object' ? (section.body?.en || '') : (section.body || '')}
                          onChange={(html) => updateSection(section.id, 'body', html)}
                        />
                      </div>
                      
                   
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-2">Image URL</label>
                        <input
                          type="url"
                          placeholder="https://example.com/image.jpg"
                          value={section.image_url}
                          onChange={(e) => updateSection(section.id, 'image_url', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-black"
                        />
                        {section.image_url && (
                          <img 
                            src={section.image_url} 
                            alt="preview" 
                            className="mt-2 w-24 h-24 object-cover rounded border border-gray-200"
                            onError={(e) => {
                              e.target.style.display = 'none'
                            }}
                          />
                        )}
                      </div>

                      {section.image_url && (
                        <details className="bg-white p-4 rounded-md border-2 border-blue-200 group">
                          <summary className="cursor-pointer flex items-center gap-2 text-xs font-semibold text-gray-700 hover:text-gray-900">
                            <ChevronDown size={16} className="group-open:rotate-180 transition-transform" />
                            Image Positioning
                          </summary>
                          <div className="space-y-3 mt-4">
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-medium text-gray-600">X Position</label>
                                <span className="text-xs text-blue-600 font-mono">{pos.x}px</span>
                              </div>
                              <input
                                type="range"
                                min="-200"
                                max="200"
                                value={pos.x}
                                onChange={(e) => updateSection(section.id, 'image_position', { ...pos, x: parseInt(e.target.value) })}
                                className="w-full"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-medium text-gray-600">Y Position</label>
                                <span className="text-xs text-blue-600 font-mono">{pos.y}px</span>
                              </div>
                              <input
                                type="range"
                                min="-200"
                                max="200"
                                value={pos.y}
                                onChange={(e) => updateSection(section.id, 'image_position', { ...pos, y: parseInt(e.target.value) })}
                                className="w-full"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-medium text-gray-600">Width</label>
                                <span className="text-xs text-blue-600 font-mono">{pos.width}px</span>
                              </div>
                              <input
                                type="range"
                                min="100"
                                max="500"
                                value={pos.width}
                                onChange={(e) => updateSection(section.id, 'image_position', { ...pos, width: parseInt(e.target.value) })}
                                className="w-full"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-medium text-gray-600">Height</label>
                                <span className="text-xs text-blue-600 font-mono">{pos.height}px</span>
                              </div>
                              <input
                                type="range"
                                min="100"
                                max="400"
                                value={pos.height}
                                onChange={(e) => updateSection(section.id, 'image_position', { ...pos, height: parseInt(e.target.value) })}
                                className="w-full"
                              />
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 mt-3 italic">💡 Or drag and resize the image directly in the preview</p>
                        </details>
                      )}
                    </div>
                  </div>
                )
              })}

              <button
                onClick={addSection}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                + Add Section
              </button>
            </div>

         
            <div className="mt-8 pt-8 border-t flex gap-4">
              <button
                onClick={() => handleSave('save')}
                disabled={saving}
                className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => handleSave('submit')}
                disabled={saving}
                className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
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

  
          <div className="bg-white rounded-lg shadow overflow-visible flex flex-col">
            <div className="text-black p-6 border-b bg-linear-to-r from-indigo-50 to-purple-50">
              <h2 className="text-2xl font-bold">Live Preview</h2>
              <p className="text-sm text-gray-600">See how your page looks</p>
            </div>

            <div 
              className="overflow-visible flex-1" 
              onMouseMove={handleMouseMove} 
              onMouseUp={handleMouseUp} 
              onMouseLeave={handleMouseUp}
            >
         
              {formData.title && (
                <div className="bg-green-50 text-gray-950 p-6">
                  <h1 className="text-3xl font-bold mb-2">{formData.title}</h1>
                  <p className="text-gray-900">{formData.description || 'Add a description...'}</p>
                </div>
              )}

              {!formData.title && (
                <div className="bg-gray-100 text-gray-400 p-6">
                  <p>Add a title to see preview...</p>
                </div>
              )}

   
              {formData.content?.sections?.length > 0 && (
                <div className="p-6 space-y-8">
                  {formData.content.sections.map((section, idx) => {
                    const defaultPos = { x: 0, y: 0, width: 300, height: 200 }
                    let pos = imagePositions[section.id] || defaultPos
                    
                    if (draggingImage?.sectionId === section.id && draggingImage.currentPos) {
                      pos = draggingImage.currentPos
                    } else if (resizingImage?.sectionId === section.id && resizingImage.currentPos) {
                      pos = resizingImage.currentPos
                    }

                    return (
                      <div key={section.id} className="border-b pb-6 last:border-b-0">
                
                        {section.type === 'carousel' && (
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Carousel</h3>
                            {section.images?.length > 0 ? (
                              <div className="bg-gray-100 rounded h-40 overflow-hidden flex items-center justify-center">
                                <img
                                  src={section.images[0]}
                                  alt="Carousel preview"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22160%22%3E%3Crect fill=%22%23ddd%22 width=%22400%22 height=%22160%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 fill=%22%23999%22 font-size=%2216%22%3EImage Preview%3C/text%3E%3C/svg%3E'
                                  }}
                                />
                              </div>
                            ) : (
                              <p className="text-gray-500 italic">No carousel images added</p>
                            )}
                            <p className="text-sm text-gray-600 mt-2">{section.images?.length || 0} images</p>
                          </div>
                        )}
                        
              
                        {section.type === 'news_ticker' && (
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">News Ticker</h3>
                            {section.items?.length > 0 ? (
                              <div className="bg-yellow-50 rounded p-3 border border-yellow-200 space-y-2">
                                {section.items.slice(0, 3).map((item, i) => (
                                  <p key={i} className="text-sm text-yellow-900">📰 {item}</p>
                                ))}
                                {section.items.length > 3 && (
                                  <p className="text-xs text-yellow-700">+ {section.items.length - 3} more items</p>
                                )}
                              </div>
                            ) : (
                              <p className="text-gray-500 italic">No news items added</p>
                            )}
                          </div>
                        )}
                        
    
                        {section.type === 'intro' && (
                          <div>
                            {section.image_url && (
                              <div className="bg-gray-100 rounded h-32 overflow-hidden mb-3 flex items-center justify-center">
                                <img
                                  src={section.image_url}
                                  alt="Intro preview"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22130%22%3E%3Crect fill=%22%23ddd%22 width=%22400%22 height=%22130%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 fill=%22%23999%22 font-size=%2214%22%3EImage%3C/text%3E%3C/svg%3E'
                                  }}
                                />
                              </div>
                            )}
                            {section.body && (
                              <div className="text-sm text-gray-700">
                                <HTMLDisplay content={section.body} />
                              </div>
                            )}
                            {!section.image_url && !section.body && (
                              <p className="text-gray-500 italic">Introduction section is empty</p>
                            )}
                          </div>
                        )}
                        
                        {!section.type || (section.type !== 'carousel' && section.type !== 'news_ticker' && section.type !== 'intro') && (
                          <>
                            {section.title && (
                              <h3 className="text-xl font-bold text-gray-900 mb-3">{section.title}</h3>
                            )}
                            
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
                                    cursor: draggingImage?.sectionId === section.id ? 'grabbing' : 'grab',
                                    position: 'relative',
                                  }}
                                  onMouseDown={(e) => handleImageMouseDown(e, section.id)}
                                  className="border-2 border-blue-400 rounded-lg overflow-hidden group"
                                >
                                  <img
                                    src={section.image_url}
                                    alt={section.title || `Section ${idx + 1}`}
                                    className="w-full h-full object-cover pointer-events-none"
                                    onError={(e) => {
                                      e.target.style.display = 'none'
                                    }}
                                  />
                                  <div
                                    onMouseDown={(e) => handleResizeMouseDown(e, section.id)}
                                    className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 cursor-se-resize group-hover:bg-blue-600 rounded-tl"
                                    title="Drag to resize"
                                  />
                                </div>
                                
                                <HTMLDisplay content={section.body} />
                                
                                <div style={{ clear: 'both' }} />
                              </div>
                            ) : section.body ? (
                              <HTMLDisplay content={section.body} />
                            ) : null}
                            
                            {section.image_url && !section.body && (
                              <div
                                style={{
                                  position: 'relative',
                                  left: `${pos.x}px`,
                                  top: `${pos.y}px`,
                                  width: `${pos.width}px`,
                                  height: `${pos.height}px`,
                                  cursor: draggingImage?.sectionId === section.id ? 'grabbing' : 'grab',
                                }}
                                onMouseDown={(e) => handleImageMouseDown(e, section.id)}
                                className="border-2 border-blue-400 rounded-lg overflow-hidden group inline-block"
                              >
                                <img
                                  src={section.image_url}
                                  alt={section.title || `Section ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.style.display = 'none'
                                  }}
                                />
                                <div
                                  onMouseDown={(e) => handleResizeMouseDown(e, section.id)}
                                  className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 cursor-se-resize group-hover:bg-blue-600 rounded-tl"
                                  title="Drag to resize"
                                />
                              </div>
                            )}
                            
                            {!section.title && !section.body && !section.image_url && (
                              <div className="text-gray-400 italic">Section {idx + 1} is empty</div>
                            )}
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {((!formData.content?.sections || formData.content.sections.length === 0) && formData.title) && (
                <div className="p-6 text-gray-400 text-center">
                  <p>Add sections to see preview...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}