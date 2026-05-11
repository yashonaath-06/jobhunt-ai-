export interface User {
  id: string
  email: string
  name?: string
  avatar?: string
  created_at: string
}

export interface Resume {
  id: string
  user_id: string
  file_url: string
  file_name: string
  parsed_data: ParsedResumeData
  ats_score?: number
  is_primary: boolean
  created_at: string
}

export interface ParsedResumeData {
  name: string
  email: string
  phone?: string
  linkedIn?: string
  location?: string
  summary: string
  technicalSkills: string[]
  softSkills: string[]
  experience: WorkExperience[]
  education: Education[]
  certifications: string[]
  yearsExperience: number
  achievements: string[]
}

export interface WorkExperience {
  company: string
  title: string
  duration: string
  description: string
  achievements: string[]
}

export interface Education {
  institution: string
  degree: string
  field: string
  year: string
}

export interface Job {
  id: string
  source: string
  source_id: string
  title: string
  company: string
  company_logo?: string
  location: string
  is_remote: boolean
  job_type: string
  salary_min?: number
  salary_max?: number
  salary_currency?: string
  description: string
  requirements: string[]
  skills: string[]
  posted_at: string
  apply_url: string
  company_url?: string
  ats_match_score?: number
  recruiter_match?: number
  skill_gap_percent?: number
  missing_keywords?: string[]
  raw_data?: any
}

export interface Application {
  id: string
  user_id: string
  job_id: string
  resume_id?: string
  status: ApplicationStatus
  applied_at?: string
  notes?: string
  follow_up_date?: string
  created_at: string
  job?: Job
}

export type ApplicationStatus = 
  | 'SAVED' 
  | 'APPLIED' 
  | 'PHONE_SCREEN' 
  | 'TECHNICAL' 
  | 'ONSITE' 
  | 'OFFER' 
  | 'REJECTED' 
  | 'GHOSTED'

export interface TailoredResume {
  id: string
  resume_id: string
  job_id: string
  content: string
  ats_score: number
  keywords_injected: string[]
  changes: string[]
  created_at: string
}

export interface UserSettings {
  id: string
  user_id: string
  email_digest: boolean
  digest_frequency: 'DAILY' | 'WEEKLY'
  preferred_locations: string[]
  max_job_age_days: number
  min_match_score: number
  auto_tailor: boolean
  dark_mode: boolean
  target_roles: string[]
}

export interface DailyDigest {
  id: string
  user_id: string
  date: string
  jobs_sent: number
  new_matches: number
  opened: boolean
}

export interface InterviewPrep {
  technicalQuestions: Question[]
  behavioralQuestions: Question[]
  companySpecific: Question[]
  questionsToAsk: string[]
  skillGaps: string[]
  preparationPlan: string[]
}

export interface Question {
  question: string
  context?: string
  suggestedAnswer?: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface CoverLetter {
  letter: string
  keyPoints: string[]
  wordCount: number
}

export interface LinkedInProfile {
  headline: string
  summary: string
  about: string
  experienceBullets: string[]
}