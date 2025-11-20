'use client'

import React, { useState, useEffect } from 'react'
import { supabase } from '../../../lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import HTMLDisplay from '@/components/HTMLDisplay'
import { CheckCircle, XCircle, Eye, LogOut, ClipboardList, Copy, Download, Share2, Filter, Calendar } from 'lucide-react'

export default function AdminDashboard() {
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedPage, setSelectedPage] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [filterStatus, setFilterStatus] = useState('pending_approval')
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser()
        
        if (!userData?.user) {
          router.push('/login/admin')
          return
        }


        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', userData.user.id)
          .single()

        if (profileErr || profile?.role !== 'admin') {
          router.push('/login/admin')
          return
        }

        setIsAuthorized(true)
        await fetchPages()
      } catch (err) {
        console.error('Auth check failed:', err)
        router.push('/login/admin')
      }
    }

    checkAuth()
  }, [router])

  const fetchPages = async () => {
    try {
      const { data: pagesData, error: err } = await supabase
        .from('landing_pages')
        .select(`
          id,
          title,
          slug,
          status,
          description,
          content,
          layout_type,
          editor_id,
          parent_version_id,
          rejection_reason,
          created_at,
          updated_at,
          published_at
        `)
        .order('updated_at', { ascending: false })

      if (err) {
        setError(err.message)
        return
      }

      setPages(pagesData || [])
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login/admin')
  }

  const handleApprove = async (pageId) => {
    const { data: userData } = await supabase.auth.getUser()
    const adminId = userData?.user?.id

    try {
      const { data: pendingPage } = await supabase
        .from('landing_pages')
        .select('*')
        .eq('id', pageId)
        .single()

      if (pendingPage?.parent_version_id) {
        
        if ((pendingPage.layout_type === 'news' || pendingPage.layout_type === 'schemes') && pendingPage.content) {
          const itemsKey = pendingPage.layout_type === 'news' ? 'articles' : 'schemes'
          const pendingItems = pendingPage.content[itemsKey] || []

          const { data: parentPage } = await supabase
            .from('landing_pages')
            .select('content')
            .eq('id', pendingPage.parent_version_id)
            .single()

          const publishedItems = parentPage?.content?.[itemsKey] || []

          const conflictingItems = []
          for (const pendingItem of pendingItems) {
            const publishedVersion = publishedItems.find(pub => pub.id === pendingItem.id)
            
            if (publishedVersion) {
              const duplicateSlugs = publishedItems.filter(
                pub => pub.slug === pendingItem.slug && pub.id !== pendingItem.id
              )
              if (duplicateSlugs.length > 0) {
                conflictingItems.push(`${pendingItem.title || pendingItem.id} (${pendingItem.slug})`)
              }
            }
          }

          if (conflictingItems.length > 0) {
            const itemType = pendingPage.layout_type === 'news' ? 'articles' : 'schemes'
            setError(`Cannot approve: ${itemType} with duplicate slugs exist: ${conflictingItems.join(', ')}. Resolve conflicts before approving.`)
            return
          }
        } else {
          const { data: conflictingPublished } = await supabase
            .from('landing_pages')
            .select('id, title, slug')
            .eq('slug', pendingPage.slug)
            .eq('status', 'published')
            .neq('id', pendingPage.parent_version_id)

          if (conflictingPublished && conflictingPublished.length > 0) {
            const list = conflictingPublished.map(p => `${p.title} (${p.slug})`).join(', ')
            setError(`Cannot approve: published page(s) with same slug exist: ${list}. Resolve the conflict before approving.`)
            return
          }
        }

        // No conflicts: proceed to delete the edit version and update the parent
        const { error: delErr } = await supabase
          .from('landing_pages')
          .delete()
          .eq('id', pageId)

        if (delErr) throw delErr
        // The parent is already published, so we just update its content
        const { error: err } = await supabase
          .from('landing_pages')
          .update({
            title: pendingPage.title,
            description: pendingPage.description,
            content: pendingPage.content,
            admin_id: adminId,
            updated_at: new Date().toISOString()
          })
          .eq('id', pendingPage.parent_version_id)

        if (err) {
          console.error('Update error:', err);
          throw err;
        }

        await supabase.from('page_audit_log').insert([{
          page_id: pendingPage.parent_version_id,
          action: 'approved',
          actor_id: adminId,
          notes: 'Edit version approved and merged'
        }])
      } else {
        
        if ((pendingPage.layout_type === 'news' || pendingPage.layout_type === 'schemes') && pendingPage.content) {
          const itemsKey = pendingPage.layout_type === 'news' ? 'articles' : 'schemes'
          const pendingItems = pendingPage.content[itemsKey] || []

          const { data: otherPublished } = await supabase
            .from('landing_pages')
            .select('content')
            .eq('layout_type', pendingPage.layout_type)
            .eq('status', 'published')
            .is('parent_version_id', null)
            .neq('id', pageId)

          const conflictingItems = []
          for (const otherPage of otherPublished || []) {
            const otherItems = otherPage.content?.[itemsKey] || []
            for (const pendingItem of pendingItems) {
              const duplicates = otherItems.filter(pub => pub.slug === pendingItem.slug)
              if (duplicates.length > 0) {
                conflictingItems.push(`${pendingItem.title || pendingItem.id} (${pendingItem.slug})`)
              }
            }
          }

          if (conflictingItems.length > 0) {
            const itemType = pendingPage.layout_type === 'news' ? 'articles' : 'schemes'
            setError(`Cannot publish: ${itemType} with duplicate slugs exist: ${conflictingItems.join(', ')}. Resolve conflicts before approving.`)
            return
          }
        } else {
          const { data: thisPage } = await supabase
            .from('landing_pages')
            .select('slug')
            .eq('id', pageId)
            .single()

          const publishSlug = thisPage?.slug

          if (publishSlug) {
            const { data: conflicting } = await supabase
              .from('landing_pages')
              .select('id, title, slug')
              .eq('slug', publishSlug)
              .eq('status', 'published')
              .neq('id', pageId)

            if (conflicting && conflicting.length > 0) {
              const list = conflicting.map(p => `${p.title || p.id} (${p.slug})`).join(', ')
              setError(`Cannot publish: published page(s) with same slug exist: ${list}. Resolve the conflict before approving.`)
              return
            }
          }
        }

        const { error: err } = await supabase
          .from('landing_pages')
          .update({
            status: 'published',
            admin_id: adminId,
            published_at: new Date().toISOString(),
          })
          .eq('id', pageId)

        if (err) {
          console.error('Approval error for new page:', err);
          throw err;
        }

        await supabase.from('page_audit_log').insert([{
          page_id: pageId,
          action: 'approved',
          actor_id: adminId,
          notes: 'Page approved and published'
        }])
      }

      setSelectedPage(null)
      setRejectReason('')
      fetchPages()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleReject = async (pageId) => {
    if (!rejectReason.trim()) {
      alert('Please provide a rejection reason')
      return
    }

    const { data: userData } = await supabase.auth.getUser()
    const adminId = userData?.user?.id

    try {
      const { data: page } = await supabase
        .from('landing_pages')
        .select('parent_version_id')
        .eq('id', pageId)
        .single()

      if (page?.parent_version_id) {
        const { error: delErr } = await supabase
          .from('landing_pages')
          .delete()
          .eq('id', pageId)

        if (delErr) throw delErr

        await supabase.from('page_audit_log').insert([{
          page_id: page.parent_version_id,
          action: 'rejected',
          actor_id: adminId,
          notes: `Changes rejected: ${rejectReason}`
        }])
      } else {
        const { error: err } = await supabase
          .from('landing_pages')
          .update({
            status: 'rejected',
            rejection_reason: rejectReason,
            admin_id: adminId,
          })
          .eq('id', pageId)

        if (err) throw err

        await supabase.from('page_audit_log').insert([{
          page_id: pageId,
          action: 'rejected',
          actor_id: adminId,
          notes: `Rejected: ${rejectReason}`
        }])
      }

      setSelectedPage(null)
      setRejectReason('')
      fetchPages()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleUnpublish = async (pageId) => {
    if (!confirm('Are you sure you want to unpublish this page?')) return

    const { data: userData } = await supabase.auth.getUser()
    const adminId = userData?.user?.id

    const { error: err } = await supabase
      .from('landing_pages')
      .update({
        status: 'draft',
        admin_id: adminId,
      })
      .eq('id', pageId)

    if (err) {
      setError(err.message)
      return
    }

    fetchPages()
  }

  const copyPageUrl = async (page) => {
    const url = `${window.location.origin}/?page=${page.slug}`
    await navigator.clipboard.writeText(url)
    alert('Page URL copied to clipboard!')
  }

  const downloadPageData = (page) => {
    const dataStr = JSON.stringify(page, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `page-${page.slug}-${new Date().toISOString().split('T')[0]}.json`
    link.click()
  }

  const filteredPages = pages.filter(p => {
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.slug.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const getStatusColor = (status) => {
    const variants = {
      draft: 'secondary',
      pending_approval: 'outline',
      published: 'default',
      rejected: 'destructive',
    }
    return variants[status] || 'secondary'
  }

  if (loading || !isAuthorized) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <Skeleton className="h-8 w-48" />
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-3 gap-8">
            <Skeleton className="col-span-2 h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    )
  }

  const pendingPages = filteredPages.filter(p => p.status === 'pending_approval')
  const publishedPages = filteredPages.filter(p => p.status === 'published')
  const rejectedPages = filteredPages.filter(p => p.status === 'rejected')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b">
        <div className="max-w-6xl mx-auto px-4 py-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          </div>
          <Button variant="destructive" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {error && (
          <Card className="mb-6 border-destructive bg-destructive/10">
            <CardContent className="pt-6 text-destructive">
              {error}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-3 gap-8">
          <div className="col-span-2">
            {selectedPage ? (
              <Card>
                <CardHeader>
                  <Button 
                    variant="ghost" 
                    onClick={() => setSelectedPage(null)}
                    className="w-fit mb-4"
                  >
                    ← Back to List
                  </Button>
                  <CardTitle>{selectedPage.title}</CardTitle>
                  <CardDescription>{selectedPage.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-semibold">Slug:</span>
                      <p className="text-muted-foreground">{selectedPage.slug}</p>
                    </div>
                    <div>
                      <span className="font-semibold">Status:</span>
                      <p className="text-muted-foreground">{selectedPage.status}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="font-semibold">Created:</span>
                      <p className="text-muted-foreground">{new Date(selectedPage.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {selectedPage.content?.sections && selectedPage.content.sections.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Eye className="w-4 h-4" />
                        Content Preview
                      </h3>
                      <div className="space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                        {selectedPage.content.sections.map((section, idx) => (
                          <Card key={idx} className="border bg-white">
                            <CardContent className="pt-6">
                              {section.title && (
                                <h4 className="font-bold text-lg text-gray-900 mb-2">{section.title}</h4>
                              )}
                              
                              {section.body && (
                                <div className="mb-3 text-sm text-gray-700 leading-relaxed border-l-4 border-blue-300 pl-3 bg-blue-50 p-3 rounded">
                                  <HTMLDisplay content={section.body} />
                                </div>
                              )}
                              
                              {section.image_url && (
                                <div className="mb-3">
                                  <img 
                                    src={section.image_url} 
                                    alt={section.title || `Section ${idx + 1}`}
                                    className="w-32 h-32 object-cover rounded border border-gray-200"
                                    onError={(e) => {
                                      e.target.innerHTML = '<div class="w-full h-full bg-gray-200 flex items-center justify-center text-xs">Image not found</div>'
                                    }}
                                  />
                                  {section.image_position && (
                                    <p className="text-xs text-gray-500 mt-2">
                                      📍 Position: X: {section.image_position.x}px, Y: {section.image_position.y}px | 
                                      Size: {section.image_position.width}x{section.image_position.height}px
                                    </p>
                                  )}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedPage.status === 'pending_approval' && (
                    <div className="space-y-4 pt-4 border-t">
                      <Button 
                        onClick={() => handleApprove(selectedPage.id)}
                        className="w-full gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve & Publish
                      </Button>

                      <div className="space-y-2">
                        <Textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Reason for rejection (optional)"
                          rows={3}
                        />
                        <Button 
                          variant="destructive"
                          onClick={() => handleReject(selectedPage.id)}
                          className="w-full gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  )}

                  {selectedPage.status === 'published' && (
                    <div className="space-y-3 pt-4 border-t">
                      <Button 
                        variant="outline"
                        onClick={() => copyPageUrl(selectedPage)}
                        className="w-full gap-2"
                      >
                        <Copy className="w-4 h-4" />
                        Copy Page URL
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => downloadPageData(selectedPage)}
                        className="w-full gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Export Page Data
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => handleUnpublish(selectedPage.id)}
                      >
                        Unpublish
                      </Button>
                    </div>
                  )}

                  {selectedPage.status === 'rejected' && selectedPage.rejection_reason && (
                    <Card className="border-destructive bg-destructive/10">
                      <CardContent className="pt-6">
                        <p className="text-sm">
                          <strong>Rejection Reason:</strong>
                          <p className="text-destructive mt-1">{selectedPage.rejection_reason}</p>
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <div className="space-y-4">
                    <div>
                      <CardTitle>Pages Management</CardTitle>
                      <CardDescription>Review and manage all submitted pages</CardDescription>
                    </div>

                    <div className="space-y-3 pt-2">
                      <input
                        type="text"
                        placeholder="Search by title or slug..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          variant={filterStatus === 'pending_approval' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setFilterStatus('pending_approval')}
                          className="gap-2"
                        >
                          <Filter className="w-4 h-4" />
                          Pending ({pendingPages.length})
                        </Button>
                        <Button
                          variant={filterStatus === 'published' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setFilterStatus('published')}
                          className="gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Published ({publishedPages.length})
                        </Button>
                        <Button
                          variant={filterStatus === 'rejected' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setFilterStatus('rejected')}
                          className="gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          Rejected ({rejectedPages.length})
                        </Button>
                        <Button
                          variant={filterStatus === 'all' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setFilterStatus('all')}
                        >
                          All ({filteredPages.length})
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {filteredPages.length === 0 ? (
                    <div className="text-center py-12">
                      <Eye className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No pages found</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPages.map(page => {
                          const hasItems = (page.layout_type === 'schemes' || page.layout_type === 'news') && 
                                          page.content && 
                                          ((page.layout_type === 'schemes' && page.content.schemes?.length > 0) ||
                                           (page.layout_type === 'news' && page.content.articles?.length > 0));
                          
                          if (hasItems) {
                            const items = page.layout_type === 'schemes' ? page.content.schemes : page.content.articles;
                            
                            return (
                              <React.Fragment key={page.id}>
                                <TableRow className="bg-gray-50">
                                  <TableCell className="font-bold">
                                    <div>
                                      <p>{page.title}</p>
                                      <p className="text-xs text-muted-foreground">{page.slug}</p>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant={getStatusColor(page.status)}>
                                      {page.status.replace('_', ' ')}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {new Date(page.created_at).toLocaleDateString()}
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setSelectedPage(page)}
                                      className="gap-2"
                                    >
                                      <Eye className="w-4 h-4" />
                                      Review
                                    </Button>
                                  </TableCell>
                                </TableRow>
                                
                                {items.map((item, idx) => (
                                  <TableRow key={`${page.id}-${item.id || item.slug || idx}`} className="hover:bg-blue-50 border-l-4 border-l-blue-300">
                                    <TableCell className="pl-8">
                                      <div>
                                        <p className="text-sm">{item.title || item.titleEn}</p>
                                        <p className="text-xs text-muted-foreground">{item.slug || ''}</p>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                        Published
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                      <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(page.created_at).toLocaleDateString()}
                                      </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setSelectedPage(page)}
                                        className="gap-2 text-xs"
                                      >
                                        <Eye className="w-3 h-3" />
                                        View
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </React.Fragment>
                            );
                          }
                          
                          return (
                            <TableRow key={page.id}>
                              <TableCell className="font-medium">
                                <div>
                                  <p>{page.title}</p>
                                  <p className="text-xs text-muted-foreground">{page.slug}</p>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant={getStatusColor(page.status)}>
                                  {page.status.replace('_', ' ')}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(page.created_at).toLocaleDateString()}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedPage(page)}
                                  className="gap-2"
                                >
                                  <Eye className="w-4 h-4" />
                                  Review
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-yellow-900">Pending Approval</span>
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">{pages.filter(p => p.status === 'pending_approval').length}</Badge>
                    </div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-green-900">Published</span>
                      <Badge className="bg-green-600">{pages.filter(p => p.status === 'published').length}</Badge>
                    </div>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-red-900">Rejected</span>
                      <Badge variant="destructive">{pages.filter(p => p.status === 'rejected').length}</Badge>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-blue-900">Total Pages</span>
                      <Badge variant="secondary">{pages.length}</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-primary/5">
              
              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Rich Text Editing</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Image Positioning</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Drag & Resize</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Approval Workflow</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Audit Logging</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
