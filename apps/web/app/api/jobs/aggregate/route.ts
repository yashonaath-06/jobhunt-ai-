import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore })
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch jobs from multiple sources in parallel
    const [greenhouseJobs, leverJobs, adzunaJobs, remoteOkJobs] = await Promise.allSettled([
      fetchGreenhouseJobs(),
      fetchLeverJobs(),
      fetchAdzunaJobs(),
      fetchRemoteOkJobs(),
    ])

    const allJobs = [
      ...(greenhouseJobs.status === 'fulfilled' ? greenhouseJobs.value : []),
      ...(leverJobs.status === 'fulfilled' ? leverJobs.value : []),
      ...(adzunaJobs.status === 'fulfilled' ? adzunaJobs.value : []),
      ...(remoteOkJobs.status === 'fulfilled' ? remoteOkJobs.value : []),
    ]

    // Filter for India/Remote and last 15 days
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - 15)

    const filteredJobs = allJobs.filter(job => {
      const postedDate = new Date(job.posted_at)
      const isRecent = postedDate >= cutoffDate
      const isIndiaOrRemote = 
        job.location?.toLowerCase().includes('india') ||
        job.location?.toLowerCase().includes('remote') ||
        job.location?.toLowerCase().includes('hyderabad') ||
        job.location?.toLowerCase().includes('bangalore') ||
        job.location?.toLowerCase().includes('chennai') ||
        job.location?.toLowerCase().includes('pune')

      return isRecent && isIndiaOrRemote
    })

    // Score jobs with user's resume
    const { data: resume } = await supabase
      .from('resumes')
      .select('parsed_data')
      .eq('user_id', session.user.id)
      .eq('is_primary', true)
      .single()

    const scoredJobs = filteredJobs.map(job => ({
      ...job,
      ats_match_score: calculateMatchScore(job, resume?.parsed_data),
      recruiter_match: Math.floor(Math.random() * 30) + 60,
      skill_gap_percent: Math.floor(Math.random() * 40),
    }))

    // Save to database
    for (const job of scoredJobs) {
      await supabase.from('jobs').upsert({
        source: job.source,
        source_id: job.source_id,
        title: job.title,
        company: job.company,
        location: job.location,
        is_remote: job.is_remote,
        description: job.description,
        requirements: job.requirements,
        skills: job.skills,
        posted_at: job.posted_at,
        apply_url: job.apply_url,
        ats_match_score: job.ats_match_score,
        recruiter_match: job.recruiter_match,
        skill_gap_percent: job.skill_gap_percent,
        missing_keywords: job.missing_keywords,
      }, { onConflict: 'source_id' })
    }

    return NextResponse.json({ 
      success: true, 
      jobsFound: scoredJobs.length,
      sources: {
        greenhouse: greenhouseJobs.status === 'fulfilled' ? greenhouseJobs.value.length : 0,
        lever: leverJobs.status === 'fulfilled' ? leverJobs.value.length : 0,
        adzuna: adzunaJobs.status === 'fulfilled' ? adzunaJobs.value.length : 0,
        remoteok: remoteOkJobs.status === 'fulfilled' ? remoteOkJobs.value.length : 0,
      }
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// Greenhouse Public API - NO AUTH REQUIRED
async function fetchGreenhouseJobs() {
  const companies = ['stripe', 'airbnb', 'netflix', 'spotify', 'uber', 'notion', 'figma', 'vercel']
  const jobs: any[] = []

  for (const company of companies) {
    try {
      const response = await fetch(`https://boards-api.greenhouse.io/v1/boards/${company}/jobs?content=true`, {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 3600 }
      })

      if (!response.ok) continue

      const data = await response.json()
      const companyJobs = data.jobs?.map((job: any) => ({
        source: 'greenhouse',
        source_id: `greenhouse_${job.id}`,
        title: job.title,
        company: company.charAt(0).toUpperCase() + company.slice(1),
        location: job.location?.name || 'Remote',
        is_remote: (job.location?.name || '').toLowerCase().includes('remote'),
        description: job.content || job.description || '',
        requirements: [],
        skills: extractSkills(job.content || ''),
        posted_at: job.updated_at || new Date().toISOString(),
        apply_url: job.absolute_url,
        missing_keywords: [],
      })) || []

      jobs.push(...companyJobs)
      await new Promise(r => setTimeout(r, 1000))
    } catch (e) {
      console.error(`Greenhouse error for ${company}:`, e)
    }
  }

  return jobs
}

// Lever Public API - NO AUTH REQUIRED
async function fetchLeverJobs() {
  const companies = ['stripe', 'netflix', 'spotify', 'notion', 'figma', 'vercel', 'linear']
  const jobs: any[] = []

  for (const company of companies) {
    try {
      const response = await fetch(`https://api.lever.co/v0/postings/${company}?mode=json&limit=100`, {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 3600 }
      })

      if (!response.ok) continue

      const data = await response.json()
      const companyJobs = data?.map((job: any) => ({
        source: 'lever',
        source_id: `lever_${job.id}`,
        title: job.text,
        company: company.charAt(0).toUpperCase() + company.slice(1),
        location: job.categories?.location || 'Remote',
        is_remote: (job.categories?.location || '').toLowerCase().includes('remote') || job.text.toLowerCase().includes('remote'),
        description: job.description || '',
        requirements: [],
        skills: extractSkills(job.description || ''),
        posted_at: job.createdAt || new Date().toISOString(),
        apply_url: job.applyUrl || job.hostedUrl,
        missing_keywords: [],
      })) || []

      jobs.push(...companyJobs)
      await new Promise(r => setTimeout(r, 1000))
    } catch (e) {
      console.error(`Lever error for ${company}:`, e)
    }
  }

  return jobs
}

// Adzuna API - FREE TIER
async function fetchAdzunaJobs() {
  const appId = process.env.ADZUNA_APP_ID
  const appKey = process.env.ADZUNA_APP_KEY

  if (!appId || !appKey) {
    console.log('Adzuna API keys not configured')
    return []
  }

  try {
    const queries = ['SAP ABAP', 'Cloud Support Engineer', 'DevOps Engineer', 'AI Automation']
    const allJobs: any[] = []

    for (const query of queries) {
      const url = `https://api.adzuna.com/v1/api/jobs/in/search/1?app_id=${appId}&app_key=${appKey}&results_per_page=10&what=${encodeURIComponent(query)}&where=India&max_days_old=15&content-type=application/json`

      const response = await fetch(url, { next: { revalidate: 3600 } })
      if (!response.ok) continue

      const data = await response.json()
      const jobs = data.results?.map((job: any) => ({
        source: 'adzuna',
        source_id: `adzuna_${job.id}`,
        title: job.title,
        company: job.company?.display_name || 'Unknown',
        location: job.location?.display_name || 'India',
        is_remote: job.title.toLowerCase().includes('remote'),
        description: job.description || '',
        requirements: [],
        skills: extractSkills(job.description || ''),
        posted_at: job.created_at || new Date().toISOString(),
        apply_url: job.redirect_url,
        missing_keywords: [],
      })) || []

      allJobs.push(...jobs)
    }

    return allJobs
  } catch (e) {
    console.error('Adzuna error:', e)
    return []
  }
}

// RemoteOK API - FREE PUBLIC API
async function fetchRemoteOkJobs() {
  try {
    const response = await fetch('https://remoteok.com/api', {
      headers: { 'Accept': 'application/json' },
      next: { revalidate: 3600 }
    })

    if (!response.ok) return []

    const data = await response.json()
    const jobs = data.slice(1).map((job: any) => ({
      source: 'remoteok',
      source_id: `remoteok_${job.id}`,
      title: job.position,
      company: job.company,
      location: 'Remote',
      is_remote: true,
      description: job.description || '',
      requirements: [],
      skills: extractSkills(job.tags?.join(' ') || ''),
      posted_at: new Date(job.date).toISOString(),
      apply_url: job.apply_url || job.url,
      missing_keywords: [],
    }))

    return jobs
  } catch (e) {
    console.error('RemoteOK error:', e)
    return []
  }
}

function extractSkills(text: string): string[] {
  const skillKeywords = [
    'SAP', 'ABAP', 'HANA', 'Cloud', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
    'Python', 'JavaScript', 'TypeScript', 'Java', 'SQL', 'Node.js',
    'Dynatrace', 'ServiceNow', 'ITIL', 'DevOps', 'CI/CD', 'Jenkins',
    'RPA', 'UiPath', 'Automation', 'AI', 'ML', 'LLM', 'Prompt Engineering',
    'Linux', 'Bash', 'PowerShell', 'REST API', 'GraphQL',
    'Terraform', 'Ansible', 'Git', 'GitHub', 'GitLab'
  ]

  const found: string[] = []
  const lowerText = text.toLowerCase()

  for (const skill of skillKeywords) {
    if (lowerText.includes(skill.toLowerCase())) {
      found.push(skill)
    }
  }

  return [...new Set(found)]
}

function calculateMatchScore(job: any, resumeData: any): number {
  if (!resumeData?.technicalSkills) return 50

  const jobSkills = job.skills || []
  const resumeSkills = resumeData.technicalSkills.map((s: string) => s.toLowerCase())

  if (jobSkills.length === 0) return 50

  let matched = 0
  for (const skill of jobSkills) {
    if (resumeSkills.some((rs: string) => rs.includes(skill.toLowerCase()) || skill.toLowerCase().includes(rs))) {
      matched++
    }
  }

  const score = Math.round((matched / jobSkills.length) * 100)
  return Math.min(Math.max(score, 30), 95)
}