import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { MetricsCards } from '@/components/dashboard/metrics-cards'
import { RecentJobs } from '@/components/dashboard/recent-jobs'
import { ApplicationPipeline } from '@/components/dashboard/application-pipeline'
import { SkillGapRadar } from '@/components/dashboard/skill-gap-radar'
import { DailyDigest } from '@/components/dashboard/daily-digest'
import { supabase } from '@/lib/supabase'

export default async function DashboardPage() {
  const cookieStore = cookies()
  const supabaseClient = createServerComponentClient({ cookies: () => cookieStore })

  const { data: { session } } = await supabaseClient.auth.getSession()
  if (!session) redirect('/login')

  // Fetch stats
  const { data: applications } = await supabaseClient
    .from('applications')
    .select('*')
    .eq('user_id', session.user.id)

  const { data: jobs } = await supabaseClient
    .from('jobs')
    .select('*')
    .gte('ats_match_score', 60)
    .order('ats_match_score', { ascending: false })
    .limit(5)

  const { data: resumes } = await supabaseClient
    .from('resumes')
    .select('*')
    .eq('user_id', session.user.id)
    .eq('is_primary', true)
    .single()

  const totalApps = applications?.length || 0
  const applied = applications?.filter(a => a.status === 'APPLIED').length || 0
  const interviewing = applications?.filter(a => ['PHONE_SCREEN', 'TECHNICAL', 'ONSITE'].includes(a.status)).length || 0
  const offers = applications?.filter(a => a.status === 'OFFER').length || 0
  const responseRate = totalApps > 0 ? Math.round((interviewing + offers) / totalApps * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here's your job hunting overview.
        </p>
      </div>

      <MetricsCards 
        totalApplications={totalApps}
        responseRate={responseRate}
        interviewRate={totalApps > 0 ? Math.round(interviewing / totalApps * 100) : 0}
        avgMatchScore={jobs?.length ? Math.round(jobs.reduce((a, b) => a + (b.ats_match_score || 0), 0) / jobs.length) : 0}
        newMatches={jobs?.length || 0}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RecentJobs jobs={jobs || []} />
          <DailyDigest userId={session.user.id} />
        </div>
        <div className="space-y-6">
          <ApplicationPipeline 
            saved={applications?.filter(a => a.status === 'SAVED').length || 0}
            applied={applied}
            interviewing={interviewing}
            offers={offers}
            rejected={applications?.filter(a => a.status === 'REJECTED').length || 0}
          />
          <SkillGapRadar resume={resumes} />
        </div>
      </div>
    </div>
  )
}