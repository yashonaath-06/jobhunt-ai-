'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, TrendingUp } from 'lucide-react'

export function SkillGapRadar({ resume }: { resume: any }) {
  const skills = resume?.parsed_data?.technicalSkills || []

  const targetSkills = [
    'SAP ABAP', 'SAP HANA', 'Cloud Computing', 'AWS', 'Azure',
    'Dynatrace', 'ServiceNow', 'Python', 'AI/ML', 'Docker',
    'Kubernetes', 'CI/CD', 'ITIL', 'Incident Management',
    'RPA', 'Prompt Engineering', 'SQL', 'REST APIs'
  ]

  const hasSkill = (skill: string) => skills.some((s: string) => 
    s.toLowerCase().includes(skill.toLowerCase()) || 
    skill.toLowerCase().includes(s.toLowerCase())
  )

  const matched = targetSkills.filter(hasSkill)
  const missing = targetSkills.filter(s => !hasSkill(s))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Skill Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-2">Matched Skills ({matched.length})</p>
          <div className="flex flex-wrap gap-1.5">
            {matched.map(skill => (
              <Badge key={skill} variant="secondary" className="bg-green-500/10 text-green-600 text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium mb-2 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-yellow-500" />
            Skill Gaps ({missing.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {missing.slice(0, 8).map(skill => (
              <Badge key={skill} variant="outline" className="text-xs">
                {skill}
              </Badge>
            ))}
            {missing.length > 8 && (
              <Badge variant="outline" className="text-xs">+{missing.length - 8} more</Badge>
            )}
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between text-sm">
            <span>Profile Completeness</span>
            <span className="font-medium">{Math.round((matched.length / targetSkills.length) * 100)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 mt-1">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
              style={{ width: `${(matched.length / targetSkills.length) * 100}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}