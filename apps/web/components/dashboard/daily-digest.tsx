'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Mail, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export function DailyDigest({ userId }: { userId: string }) {
  return (
    <Card className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 border-blue-500/20">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Mail className="w-4 h-4 text-blue-500" />
          Daily Job Digest
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <p className="font-medium text-sm">Scheduled for 8:00 AM</p>
            <p className="text-xs text-muted-foreground">Every day with new matches</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Sources</span>
            <div className="flex gap-1">
              <Badge variant="outline" className="text-xs">Greenhouse</Badge>
              <Badge variant="outline" className="text-xs">Lever</Badge>
              <Badge variant="outline" className="text-xs">Adzuna</Badge>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Locations</span>
            <span className="text-xs">India + Remote</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Max Age</span>
            <span className="text-xs">15 days</span>
          </div>
        </div>

        <Link href="/settings">
          <Button variant="outline" size="sm" className="w-full gap-1">
            Configure Digest <ArrowRight className="w-3 h-3" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}