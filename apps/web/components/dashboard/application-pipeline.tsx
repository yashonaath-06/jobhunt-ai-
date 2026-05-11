'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Briefcase, Send, Phone, Code, Building, Trophy, XCircle } from 'lucide-react'

interface PipelineProps {
  saved: number
  applied: number
  interviewing: number
  offers: number
  rejected: number
}

export function ApplicationPipeline({ saved, applied, interviewing, offers, rejected }: PipelineProps) {
  const stages = [
    { name: 'Saved', count: saved, icon: Briefcase, color: 'bg-gray-500' },
    { name: 'Applied', count: applied, icon: Send, color: 'bg-blue-500' },
    { name: 'Interviewing', count: interviewing, icon: Phone, color: 'bg-purple-500' },
    { name: 'Offers', count: offers, icon: Trophy, color: 'bg-green-500' },
    { name: 'Rejected', count: rejected, icon: XCircle, color: 'bg-red-500' },
  ]

  const total = saved + applied + interviewing + offers + rejected

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Application Pipeline</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {stages.map((stage) => (
          <div key={stage.name} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <stage.icon className="w-4 h-4 text-muted-foreground" />
                <span>{stage.name}</span>
              </div>
              <span className="font-medium">{stage.count}</span>
            </div>
            <Progress 
              value={total > 0 ? (stage.count / total) * 100 : 0} 
              className="h-2"
            />
          </div>
        ))}

        <div className="pt-2 border-t">
          <div className="flex justify-between text-sm font-medium">
            <span>Total</span>
            <span>{total}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}