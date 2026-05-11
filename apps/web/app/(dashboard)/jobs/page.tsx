'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { JobCard } from '@/components/jobs/job-card'
import { JobFilters } from '@/components/jobs/job-filters'
import { JobPagination } from '@/components/jobs/job-pagination'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Search, RefreshCw, Loader2 } from 'lucide-react'

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    location: 'all',
    remote: false,
    minMatch: 60,
    maxAge: 15,
  })
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [aggregating, setAggregating] = useState(false)

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      let query = supabase
        .from('jobs')
        .select('*', { count: 'exact' })
        .gte('ats_match_score', filters.minMatch)
        .gte('posted_at', new Date(Date.now() - filters.maxAge * 24 * 60 * 60 * 1000).toISOString())
        .order('ats_match_score', { ascending: false })

      if (filters.location !== 'all') {
        query = query.ilike('location', `%${filters.location}%`)
      }
      if (filters.remote) {
        query = query.eq('is_remote', true)
      }
      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,company.ilike.%${searchQuery}%`)
      }

      const { data, count, error } = await query
        .range((page - 1) * 20, page * 20 - 1)

      if (error) throw error

      setJobs(data || [])
      setTotalPages(Math.ceil((count || 0) / 20))
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const triggerAggregation = async () => {
    setAggregating(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const response = await fetch('/api/jobs/aggregate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      if (!response.ok) throw new Error('Aggregation failed')

      toast.success('Job search started! New jobs will appear soon.')
      setTimeout(fetchJobs, 5000)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setAggregating(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [filters, page, searchQuery])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Job Matches</h1>
          <p className="text-muted-foreground mt-1">
            AI-scored jobs from multiple sources
          </p>
        </div>
        <Button 
          onClick={triggerAggregation} 
          disabled={aggregating}
          className="gap-2"
        >
          {aggregating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {aggregating ? 'Searching...' : 'Find New Jobs'}
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs, companies, skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <JobFilters filters={filters} onChange={setFilters} />

      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground mt-2">Loading jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12 bg-muted/30 rounded-lg">
            <p className="text-muted-foreground">No jobs found matching your criteria</p>
            <Button variant="outline" className="mt-4" onClick={triggerAggregation}>
              Search for Jobs
            </Button>
          </div>
        ) : (
          jobs.map((job) => <JobCard key={job.id} job={job} />)
        )}
      </div>

      {totalPages > 1 && (
        <JobPagination 
          currentPage={page} 
          totalPages={totalPages} 
          onPageChange={setPage} 
        />
      )}
    </div>
  )
}