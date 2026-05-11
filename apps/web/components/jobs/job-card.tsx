'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { 
  MapPin, Building2, Calendar, ExternalLink, Bookmark, 
  BookmarkCheck, Sparkles, AlertCircle, Wand2 
} from 'lucide-react'
import { timeAgo, truncate } from '@/lib/utils'

export function JobCard({ job }: { job: any }) {
  const [saved, setSaved] = useState(false)
  const [tailoring, setTailoring] = useState(false)
  const [tailoredContent, setTailoredContent] = useState<string | null>(null)

  const matchColor = job.ats_match_score >= 80 ? 'text-green-500' : 
                     job.ats_match_score >= 60 ? 'text-yellow-500' : 'text-red-500'
  const matchBg = job.ats_match_score >= 80 ? 'bg-green-500/10' : 
                  job.ats_match_score >= 60 ? 'bg-yellow-500/10' : 'bg-red-500/10'

  const handleSave = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        toast.error('Please login to save jobs')
        return
      }

      if (!saved) {
        await fetch('/api/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobId: job.id, status: 'SAVED' })
        })
      }
      setSaved(!saved)
      toast.success(saved ? 'Removed from saved' : 'Job saved!')
    } catch (e) {
      toast.error('Failed to save job')
    }
  }

  const handleTailor = async () => {
    setTailoring(true)
    try {
      const response = await fetch('/api/ai/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          resumeData: {}, // Will be fetched from DB in real implementation
          jobDescription: job.description,
          jobTitle: job.title,
          company: job.company
        })
      })
      const data = await response.json()
      setTailoredContent(data.tailoredContent || data.error)
      toast.success('Resume tailored!')
    } catch (e) {
      toast.error('Tailoring failed')
    } finally {
      setTailoring(false)
    }
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-muted-foreground/20">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-primary" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-lg">{job.title}</h3>
                {job.is_remote && (
                  <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 text-xs">
                    Remote
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs">{job.source}</Badge>
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-1 flex-wrap">
                <Building2 className="w-3 h-3" /> {job.company}
                <span className="mx-1">•</span>
                <MapPin className="w-3 h-3" /> {job.location}
              </p>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            {saved ? (
              <BookmarkCheck className="w-5 h-5 text-primary" />
            ) : (
              <Bookmark className="w-5 h-5 text-muted-foreground" />
            )}
          </button>
        </div>

        {/* AI Match Score */}
        <div className="mt-4">
          <div className={`p-3 rounded-lg ${matchBg}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                AI Match Score
              </span>
              <span className={`text-lg font-bold ${matchColor}`}>
                {job.ats_match_score}%
              </span>
            </div>
            <Progress value={job.ats_match_score} className="h-2" />
            <div className="flex justify-between mt-1 text-xs text-muted-foreground">
              <span>Recruiter Match: {job.recruiter_match}%</span>
              <span>Skill Gap: {job.skill_gap_percent}%</span>
            </div>
          </div>
        </div>

        {/* Missing Keywords */}
        {job.missing_keywords?.length > 0 && (
          <div className="mt-3 flex items-start gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-muted-foreground">Missing: </span>
              {job.missing_keywords.slice(0, 5).map((kw: string, i: number) => (
                <span key={kw} className="text-yellow-600 dark:text-yellow-400">
                  {kw}{i < Math.min(job.missing_keywords.length, 5) - 1 ? ', ' : ''}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
          {truncate(job.description, 200)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {job.skills?.slice(0, 6).map((skill: string) => (
            <Badge key={skill} variant="outline" className="text-xs">
              {skill}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="px-6 py-4 border-t bg-muted/30 flex flex-wrap gap-2 justify-between">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {timeAgo(job.posted_at)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Wand2 className="w-3 h-3" />
                Tailor Resume
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>AI Resume Tailoring</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Our AI will analyze this job and optimize your resume with missing keywords.
                </p>
                <Button 
                  onClick={handleTailor} 
                  disabled={tailoring}
                  className="w-full gap-2"
                >
                  {tailoring ? <Sparkles className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                  {tailoring ? 'Optimizing...' : 'Generate Tailored Resume'}
                </Button>
                {tailoredContent && (
                  <div className="bg-muted p-4 rounded-lg text-sm whitespace-pre-wrap max-h-96 overflow-y-auto">
                    {tailoredContent}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Button 
            size="sm" 
            className="gap-1"
            onClick={() => window.open(job.apply_url, '_blank')}
          >
            <ExternalLink className="w-3 h-3" />
            Apply
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}