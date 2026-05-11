import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Sparkles, Briefcase, Target, Zap, Shield } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted">
      {/* Hero */}
      <div className="container mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-6">
          <Sparkles className="w-4 h-4" />
          AI-Powered Job Hunting
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Find Your Dream Job with{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
            AI
          </span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Upload your resume, and let AI find matching jobs, tailor your applications, 
          and track your progress — all in one place.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register">
            <Button size="lg" className="gap-2">
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              Sign In
            </Button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-card border">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4">
              <Briefcase className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Smart Job Matching</h3>
            <p className="text-muted-foreground">
              AI scans thousands of jobs from Greenhouse, Lever, Adzuna, and RemoteOK to find your perfect match.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-card border">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-purple-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">ATS Optimization</h3>
            <p className="text-muted-foreground">
              Get ATS match scores, identify missing keywords, and generate tailored resumes for each job.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-card border">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-green-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Track Applications</h3>
            <p className="text-muted-foreground">
              Kanban board to track every application from saved to offer. Never lose track of your opportunities.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold text-primary">4</p>
            <p className="text-sm text-muted-foreground">Job Sources</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary">15</p>
            <p className="text-sm text-muted-foreground">Day Freshness</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary">100%</p>
            <p className="text-sm text-muted-foreground">Free to Use</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-primary">AI</p>
            <p className="text-sm text-muted-foreground">Powered</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-2xl mx-auto p-8 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border">
          <h2 className="text-3xl font-bold mb-4">Ready to Find Your Next Role?</h2>
          <p className="text-muted-foreground mb-6">
            Join thousands of job seekers using AI to land their dream jobs faster.
          </p>
          <Link href="/register">
            <Button size="lg" className="gap-2">
              Start Your Job Hunt <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>Built with Next.js + Supabase + Gemini AI. Completely free tier.</p>
      </footer>
    </div>
  )
}