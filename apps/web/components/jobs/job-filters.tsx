'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { SlidersHorizontal, MapPin, Calendar, Target } from 'lucide-react'

interface Filters {
  location: string
  remote: boolean
  minMatch: number
  maxAge: number
}

export function JobFilters({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const locations = ['all', 'Remote', 'Hyderabad', 'Bangalore', 'Chennai', 'Pune', 'Mumbai', 'India']
  const matchScores = [50, 60, 70, 80, 90]
  const maxAges = [7, 15, 30]

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 bg-muted/30 rounded-lg">
      <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 text-muted-foreground" />
        <Select 
          value={filters.location} 
          onValueChange={(v) => onChange({ ...filters, location: v })}
        >
          <SelectTrigger className="w-[140px] h-8 text-xs">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            {locations.map(loc => (
              <SelectItem key={loc} value={loc} className="text-xs">
                {loc === 'all' ? 'All Locations' : loc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Target className="w-4 h-4 text-muted-foreground" />
        <Select 
          value={filters.minMatch.toString()} 
          onValueChange={(v) => onChange({ ...filters, minMatch: parseInt(v) })}
        >
          <SelectTrigger className="w-[140px] h-8 text-xs">
            <SelectValue placeholder="Min Match" />
          </SelectTrigger>
          <SelectContent>
            {matchScores.map(score => (
              <SelectItem key={score} value={score.toString()} className="text-xs">
                {score}%+ Match
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-muted-foreground" />
        <Select 
          value={filters.maxAge.toString()} 
          onValueChange={(v) => onChange({ ...filters, maxAge: parseInt(v) })}
        >
          <SelectTrigger className="w-[140px] h-8 text-xs">
            <SelectValue placeholder="Max Age" />
          </SelectTrigger>
          <SelectContent>
            {maxAges.map(age => (
              <SelectItem key={age} value={age.toString()} className="text-xs">
                Last {age} days
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <Switch 
          id="remote" 
          checked={filters.remote}
          onCheckedChange={(v) => onChange({ ...filters, remote: v })}
        />
        <Label htmlFor="remote" className="text-xs">Remote Only</Label>
      </div>
    </div>
  )
}