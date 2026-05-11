'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { ApplicationKanban } from '@/components/applications/application-kanban'
import { ApplicationStats } from '@/components/applications/application-stats'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Loader2, Plus } from 'lucide-react'

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchApplications = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          job:jobs(*)
        `)
        .eq('user_id', session.user.id)
        .order('updated_at', { ascending: false })

      if (error) throw error
      setApplications(data || [])
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchApplications()
  }, [fetchApplications])

  const stats = {
    total: applications.length,
    saved: applications.filter(a => a.status === 'SAVED').length,
    applied: applications.filter(a => a.status === 'APPLIED').length,
    interviewing: applications.filter(a => ['PHONE_SCREEN', 'TECHNICAL', 'ONSITE'].includes(a.status)).length,
    offers: applications.filter(a => a.status === 'OFFER').length,
    rejected: applications.filter(a => a.status === 'REJECTED').length,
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Application Tracker</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your job applications
          </p>
        </div>
      </div>

      <ApplicationStats stats={stats} />
      <ApplicationKanban 
        applications={applications} 
        onUpdate={fetchApplications}
      />
    </div>
  )
}