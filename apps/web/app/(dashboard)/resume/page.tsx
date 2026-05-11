'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { ResumeUpload } from '@/components/resume/resume-upload'
import { ResumeViewer } from '@/components/resume/resume-viewer'
import { ResumeTailor } from '@/components/resume/resume-tailor'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { FileText, Wand2, Sparkles, Loader2 } from 'lucide-react'

export default function ResumePage() {
  const [resumes, setResumes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeResume, setActiveResume] = useState<any>(null)

  const fetchResumes = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setResumes(data || [])
      if (data && data.length > 0) {
        setActiveResume(data.find((r: any) => r.is_primary) || data[0])
      }
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchResumes()
  }, [fetchResumes])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resume Manager</h1>
        <p className="text-muted-foreground mt-1">
          Upload, parse, and AI-optimize your resume
        </p>
      </div>

      <Tabs defaultValue="upload" className="space-y-6">
        <TabsList>
          <TabsTrigger value="upload" className="gap-1">
            <FileText className="w-4 h-4" /> Upload & Parse
          </TabsTrigger>
          <TabsTrigger value="view" className="gap-1">
            <Sparkles className="w-4 h-4" /> View Parsed
          </TabsTrigger>
          <TabsTrigger value="tailor" className="gap-1">
            <Wand2 className="w-4 h-4" /> AI Tailor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <ResumeUpload onUpload={fetchResumes} />
        </TabsContent>

        <TabsContent value="view">
          {activeResume ? (
            <ResumeViewer resume={activeResume} />
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No resume uploaded yet</p>
                <Button className="mt-4" onClick={() => document.querySelector('[value="upload"]')?.dispatchEvent(new Event('click'))}>
                  Upload Resume
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="tailor">
          {activeResume ? (
            <ResumeTailor resume={activeResume} />
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Upload a resume first to use AI tailoring</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}