'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../../lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { FileText, Plus, Edit, Trash2, LogOut } from 'lucide-react'

export default function EditorDashboard() {
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current user
        const { data: userData } = await supabase.auth.getUser()
        const userId = userData?.user?.id

        if (!userId) {
          router.push('/login/editor')
          return
        }

        // Verify editor role from profiles table
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', userId)
          .single()

        if (profileErr || profile?.role !== 'editor') {
          router.push('/login/editor')
          return
        }

        setUser(userData.user)

        const { data: pagesData, error: pagesErr } = await supabase
          .from('landing_pages')
          .select(`
            id,
            title,
            slug,
            status,
            created_at,
            updated_at,
            editor_id
          `)
          .eq('editor_id', userId)
          .order('updated_at', { ascending: false })

        if (pagesErr) {
          setError(pagesErr.message)
          return
        }

        setPages(pagesData || [])
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login/editor')
  }

  const handleDelete = async (pageId) => {
    if (!confirm('Are you sure you want to delete this page?')) return

    const { error } = await supabase
      .from('landing_pages')
      .delete()
      .eq('id', pageId)

    if (error) {
      setError(error.message)
      return
    }

    setPages(pages.filter(p => p.id !== pageId))
  }

  const getStatusColor = (status) => {
    const variants = {
      draft: 'secondary',
      pending_approval: 'outline',
      published: 'default',
      rejected: 'destructive',
    }
    return variants[status] || 'secondary'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <Skeleton className="h-8 w-48" />
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="space-y-4">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-6xl mx-auto px-4 py-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Editor Dashboard</h1>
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

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Quick Access - Edit Pages</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Link href="/editor/dashboard/home">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <CardTitle className="text-lg">🏠 Home Page</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Carousel, news, introduction</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/editor/dashboard/schemes">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <CardTitle className="text-lg">📋 Schemes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Government schemes & programs</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/editor/dashboard/pages">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <CardTitle className="text-lg">📄 Other Pages</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Custom pages & dropdown selection</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Pages</CardTitle>
            <CardDescription>Manage and publish your landing pages</CardDescription>
          </CardHeader>
          <CardContent>
            {pages.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No pages yet. Create your first page!</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pages.map(page => (
                    <TableRow key={page.id}>
                      <TableCell className="font-medium">{page.title}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{page.slug}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(page.status)}>
                          {page.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(page.updated_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Link href={`/editor/dashboard/edit/${page.id}`}>
                          <Button variant="outline" size="sm" className="gap-2">
                            <Edit className="w-4 h-4" />
                            Edit
                          </Button>
                        </Link>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleDelete(page.id)}
                          className="gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="mt-8 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">How it works:</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="text-sm space-y-2">
              <li>✓ Create or edit pages in draft status</li>
              <li>✓ Submit for approval when ready</li>
              <li>✓ Admin will review and approve/reject</li>
              <li>✓ Published pages are live on the landing page</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
