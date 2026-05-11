'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ArrowRight, MapPin, Building2, Calendar } from 'lucide-react'
import { timeAgo } from '@/lib/utils'

export function RecentJobs({ jobs }: { jobs: any[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Top Job Matches</CardTitle>
        <Link href="/jobs">
          <Button variant="ghost" size="sm" className="gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {jobs.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>No job matches yet. Upload your resume to get started!</p>
          </div>
        )}
        {jobs.map((job) => (
          <div key={job.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-medium truncate">{job.title}</h4>
                {job.is_remote && (
                  <Badge variant="secondary" className="text-xs">Remote</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                <Building2 className="w-3 h-3" /> {job.company}
                <span className="mx-1">•</span>
                <MapPin className="w-3 h-3" /> {job.location}
              </p>
              <div className="mt-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span>Match Score</span>
                  <span className="font-medium">{job.ats_match_score}%</span>
                </div>
                <Progress value={job.ats_match_score} className="h-1.5" />
              </div>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1 flex-shrink-0">
              <Calendar className="w-3 h-3" />
              {timeAgo(job.posted_at)}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}