'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Briefcase, Send, Phone, Trophy, XCircle, Loader2 } from 'lucide-react'

interface StatsProps {
  stats: {
    total: number
    saved: number
    applied: number
    interviewing: number
    offers: number
    rejected: number
  }
}

export function ApplicationStats({ stats }: StatsProps) {
  const cards = [
    { label: 'Total', value: stats.total, icon: Briefcase, color: 'bg-blue-500/10 text-blue-500' },
    { label: 'Applied', value: stats.applied, icon: Send, color: 'bg-purple-500/10 text-purple-500' },
    { label: 'Interviewing', value: stats.interviewing, icon: Phone, color: 'bg-orange-500/10 text-orange-500' },
    { label: 'Offers', value: stats.offers, icon: Trophy, color: 'bg-green-500/10 text-green-500' },
    { label: 'Rejected', value: stats.rejected, icon: XCircle, color: 'bg-red-500/10 text-red-500' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${card.color}`}>
              <card.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-xs text-muted-foreground">{card.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}