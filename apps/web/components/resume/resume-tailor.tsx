'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import { Wand2, Sparkles, Loader2, CheckCircle, Download, Copy } from 'lucide-react'

export function ResumeTailor({ resume }: { resume: any }) {
  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleTailor = async () => {
    if (!jobDescription) {
      toast.error('Please enter a job description')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/ai/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: resume.parsed_data,
          jobDescription,
          jobTitle,
          company,
        }),
      })

      if (!response.ok) throw new Error('Tailoring failed')

      const data = await response.json()
      setResult(data)
      toast.success('Resume tailored successfully!')
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            AI Resume Tailoring
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Job Title</Label>
              <Input 
                placeholder="e.g. SAP ABAP Developer" 
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Company</Label>
              <Input 
                placeholder="e.g. Accenture" 
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Job Description</Label>
            <Textarea 
              placeholder="Paste the full job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={8}
            />
          </div>
          <Button 
            onClick={handleTailor} 
            disabled={loading}
            className="w-full gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Optimizing with AI...' : 'Generate Tailored Resume'}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card className="border-green-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              Tailored Resume
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-muted p-3 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary">{result.atsScore}%</p>
                <p className="text-xs text-muted-foreground">ATS Score</p>
              </div>
              <div className="bg-muted p-3 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary">{result.keywordsInjected?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Keywords Added</p>
              </div>
              <div className="bg-muted p-3 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary">{result.changes?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Changes</p>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Keywords Injected:</p>
              <div className="flex flex-wrap gap-2">
                {result.keywordsInjected?.map((kw: string) => (
                  <Badge key={kw} variant="secondary" className="bg-green-500/10 text-green-600">
                    + {kw}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm font-medium mb-2">Tailored Content:</p>
              <div className="text-sm whitespace-pre-wrap font-mono">
                {result.tailoredContent}
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => {
                  navigator.clipboard.writeText(result.tailoredContent)
                  toast.success('Copied to clipboard!')
                }}
              >
                <Copy className="w-4 h-4" />
                Copy
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}