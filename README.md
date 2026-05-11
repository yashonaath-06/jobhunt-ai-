# JobHunt AI - AI-Powered Job Hunting Platform

A fully autonomous, AI-powered personal job hunting web application built with free-tier services.

## Features

- Resume upload & AI parsing (Gemini free tier)
- ATS keyword extraction & skill analysis
- Job aggregation from Greenhouse, Lever, Adzuna, RemoteOK
- AI match scoring (ATS %, recruiter %, skill gap %)
- Resume tailoring per job description
- Cover letter generation
- Interview preparation questions
- Application tracking (Kanban board)
- Daily job digest
- Dark/light mode
- Mobile responsive

## Tech Stack (All Free Tier)

| Component | Service | Free Tier |
|-----------|---------|-----------|
| Frontend | Next.js 15 + Vercel | Free hosting |
| Database | Supabase PostgreSQL | 500MB |
| Auth | Supabase Auth | 50K users/mo |
| Storage | Supabase Storage | 1GB |
| AI | Gemini 1.5 Flash | 1,500 req/day |
| Cron | GitHub Actions | 2,000 min/mo |

## Quick Start

### 1. Clone & Install
```bash
git clone <repo-url>
cd jobhunt-ai/apps/web
npm install
```

### 2. Set up Supabase
1. Create free project at [supabase.com](https://supabase.com)
2. Run the SQL in `infra/database.sql` in SQL Editor
3. Enable Email provider in Auth settings
4. Create Storage bucket "resumes" (public)
5. Copy project URL and anon key

### 3. Configure Environment
```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

### 4. Get Gemini API Key (Free)
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create free API key
3. Add to `.env.local`

### 5. Run Locally
```bash
npm run dev
```

### 6. Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

## Job Sources

| Source | API Type | Auth Required |
|--------|----------|---------------|
| Greenhouse | Public REST | No |
| Lever | Public REST | No |
| Adzuna | REST API | App ID + Key (free) |
| RemoteOK | Public REST | No |

## Daily Job Aggregation

The platform fetches new jobs automatically via:
- Manual "Find New Jobs" button
- GitHub Actions cron (optional setup)

## Your Profile Context

Optimized for:
- SAP ABAP Developer roles
- Cloud Support Engineer
- AI Automation Analyst
- Production Support Engineer
- Dynatrace + ServiceNow
- Technical Operations

## Cost: $0/month

All services used are within free tiers.

## License

MIT
