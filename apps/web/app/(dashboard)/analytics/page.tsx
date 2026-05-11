'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Loader2, TrendingUp, Target, Clock, Award } from 'lucide-react'

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const { data: applications } = await supabase
        .from('applications')
        .select('*')
        .eq('user_id', session.user.id)

      const { data: jobs } = await supabase
        .from('jobs')
        .select('*')
        .gte('ats_match_score', 60)

      const total = applications?.length || 0
      const applied = applications?.filter((a: any) => a.status === 'APPLIED').length || 0
      const interviewing = applications?.filter((a: any) => ['PHONE_SCREEN', 'TECHNICAL', 'ONSITE'].includes(a.status)).length || 0
      const offers = applications?.filter((a: any) => a.status === 'OFFER').length || 0
      const rejected = applications?.filter((a: any) => a.status === 'REJECTED').length || 0

      setStats({
        totalApplications: total,
        responseRate: total > 0 ? Math.round(((interviewing + offers) / total) * 100) : 0,
        interviewRate: total > 0 ? Math.round((interviewing / total) * 100) : 0,
        offerRate: total > 0 ? Math.round((offers / total) * 100) : 0,
        avgMatchScore: jobs?.length ? Math.round(jobs.reduce((a: number, b: any) => a + (b.ats_match_score || 0), 0) / jobs.length) : 0,
        totalJobs: jobs?.length || 0,
        pipeline: {
          saved: applications?.filter((a: any) => a.status === 'SAVED').length || 0,
          applied,
          interviewing,
          offers,
          rejected,
          ghosted: applications?.filter((a: any) => a.status === 'GHOSTED').length || 0,
        }
      })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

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
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Track your job hunting performance
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-muted-foreground">Response Rate</span>
            </div>
            <p className="text-3xl font-bold">{stats?.responseRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-purple-500" />
              <span className="text-sm text-muted-foreground">Interview Rate</span>
            </div>
            <p className="text-3xl font-bold">{stats?.interviewRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-4 h-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Offer Rate</span>
            </div>
            <p className="text-3xl font-bold">{stats?.offerRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-orange-500" />
              <span className="text-sm text-muted-foreground">Avg Match Score</span>
            </div>
            <p className="text-3xl font-bold">{stats?.avgMatchScore}%</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Application Funnel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {stats?.pipeline && Object.entries(stats.pipeline).map(([key, value]: [string, any]) => {
            const total = stats.totalApplications || 1
            const percentage = Math.round((value / total) * 100)
            const colors: Record<string, string> = {
              saved: 'bg-gray-500',
              applied: 'bg-blue-500',
              interviewing: 'bg-purple-500',
              offers: 'bg-green-500',
              rejected: 'bg-red-500',
              ghosted: 'bg-gray-400',
            }
            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize">{key.replace('_', ' ')}</span>
                  <span className="font-medium">{value} ({percentage}%)</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`${colors[key]} h-2 rounded-full transition-all`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Job Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['greenhouse', 'lever', 'adzuna', 'remoteok'].map(source => (
              <div key={source} className="flex items-center gap-2">
                <Badge variant="outline" className="capitalize">{source}</Badge>
                <span className="text-sm text-muted-foreground">Active</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}