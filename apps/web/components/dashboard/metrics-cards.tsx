'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Briefcase, Target, Award, Zap } from 'lucide-react'
import { motion } from 'framer-motion'

interface MetricsProps {
  totalApplications: number
  responseRate: number
  interviewRate: number
  avgMatchScore: number
  newMatches: number
}

export function MetricsCards({ totalApplications, responseRate, interviewRate, avgMatchScore, newMatches }: MetricsProps) {
  const cards = [
    {
      title: 'Total Applications',
      value: totalApplications,
      icon: Briefcase,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      change: '+12%',
    },
    {
      title: 'Response Rate',
      value: `${responseRate}%`,
      icon: TrendingUp,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      change: '+5%',
    },
    {
      title: 'Interview Rate',
      value: `${interviewRate}%`,
      icon: Award,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      change: '+2%',
    },
    {
      title: 'Avg Match Score',
      value: `${avgMatchScore}%`,
      icon: Target,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      change: '+8%',
    },
    {
      title: 'New Matches',
      value: newMatches,
      icon: Zap,
      color: 'text-pink-500',
      bg: 'bg-pink-500/10',
      change: 'Today',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/50 border-muted-foreground/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-4">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`p-1.5 rounded-lg ${card.bg}`}>
                <card.icon className={`w-3.5 h-3.5 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-xl font-bold">{card.value}</div>
              <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {card.change}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}