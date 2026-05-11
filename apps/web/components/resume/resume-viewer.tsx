'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Download, Briefcase, GraduationCap, Award, User, FileText } from 'lucide-react'

export function ResumeViewer({ resume }: { resume: any }) {
  const data = resume.parsed_data || {}

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Personal Info
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-lg font-semibold">{data.name || 'Unknown'}</p>
          <p className="text-sm text-muted-foreground">{data.email}</p>
          {data.phone && <p className="text-sm text-muted-foreground">{data.phone}</p>}
          {data.location && <p className="text-sm text-muted-foreground">{data.location}</p>}
          {data.linkedIn && (
            <a href={data.linkedIn} target="_blank" rel="noopener" className="text-sm text-primary hover:underline">
              LinkedIn Profile
            </a>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{data.summary || 'No summary detected'}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Skills ({data.technicalSkills?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {data.technicalSkills?.map((skill: string) => (
              <Badge key={skill} variant="secondary">{skill}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="w-5 h-5" />
            Experience ({data.experience?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.experience?.map((exp: any, i: number) => (
            <div key={i} className="border-l-2 border-primary/20 pl-4">
              <p className="font-medium">{exp.title}</p>
              <p className="text-sm text-muted-foreground">{exp.company} • {exp.duration}</p>
              <p className="text-sm mt-1">{exp.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Education
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {data.education?.map((edu: any, i: number) => (
            <div key={i}>
              <p className="font-medium">{edu.degree} in {edu.field}</p>
              <p className="text-sm text-muted-foreground">{edu.institution} • {edu.year}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button variant="outline" className="gap-2" onClick={() => window.open(resume.file_url, '_blank')}>
          <Download className="w-4 h-4" />
          Download Original
        </Button>
      </div>
    </div>
  )
}