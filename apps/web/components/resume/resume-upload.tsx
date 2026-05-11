'use client'

import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Upload, FileText, Loader2, CheckCircle, AlertTriangle } from 'lucide-react'

export function ResumeUpload({ onUpload }: { onUpload: () => void }) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [parsedData, setParsedData] = useState<any>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleFile = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB')
      return
    }
    if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      toast.error('Only PDF and DOCX files are supported')
      return
    }

    setUploading(true)
    setProgress(10)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${session.user.id}/${Date.now()}.${fileExt}`

      setProgress(30)
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(fileName, file, { upsert: true })

      if (uploadError) throw uploadError

      setProgress(50)
      const { data: { publicUrl } } = supabase.storage
        .from('resumes')
        .getPublicUrl(fileName)

      // Call parse API
      setProgress(70)
      const parseResponse = await fetch('/api/resumes/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fileUrl: publicUrl, 
          fileName: file.name,
          fileType: file.type 
        }),
      })

      if (!parseResponse.ok) throw new Error('Parsing failed')

      const parseResult = await parseResponse.json()
      setProgress(90)

      // Save to database
      const { error: dbError } = await supabase
        .from('resumes')
        .insert({
          user_id: session.user.id,
          file_url: publicUrl,
          file_name: file.name,
          parsed_data: parseResult.parsedData,
          is_primary: true,
        })

      if (dbError) throw dbError

      setProgress(100)
      setParsedData(parseResult.parsedData)
      toast.success('Resume uploaded and parsed successfully!')
      onUpload()
    } catch (error: any) {
      toast.error(error.message || 'Upload failed')
      console.error(error)
    } finally {
      setUploading(false)
    }
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [])

  return (
    <div className="space-y-6">
      <Card className={`border-2 border-dashed transition-colors ${dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}`}>
        <CardContent className="p-8">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className="text-center"
          >
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              id="resume-upload"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <label htmlFor="resume-upload" className="cursor-pointer block">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                {uploading ? (
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                ) : (
                  <Upload className="w-8 h-8 text-primary" />
                )}
              </div>
              <h3 className="text-lg font-medium">
                {uploading ? 'Processing...' : 'Drop your resume here'}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                PDF, DOCX up to 5MB
              </p>
            </label>
          </div>

          {uploading && (
            <div className="mt-6 space-y-2">
              <Progress value={progress} className="w-full" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{progress < 50 ? 'Uploading...' : progress < 80 ? 'AI parsing...' : 'Saving...'}</span>
                <span>{progress}%</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {parsedData && (
        <Card className="border-green-500/20 bg-green-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              Parse Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-background p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">Skills</p>
                <p className="text-2xl font-bold">{parsedData.technicalSkills?.length || 0}</p>
              </div>
              <div className="bg-background p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">Experience</p>
                <p className="text-2xl font-bold">{parsedData.yearsExperience || 0}y</p>
              </div>
              <div className="bg-background p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">Education</p>
                <p className="text-2xl font-bold">{parsedData.education?.length || 0}</p>
              </div>
              <div className="bg-background p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">Certifications</p>
                <p className="text-2xl font-bold">{parsedData.certifications?.length || 0}</p>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Detected Skills</p>
              <div className="flex flex-wrap gap-2">
                {parsedData.technicalSkills?.slice(0, 15).map((skill: string) => (
                  <span key={skill} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}