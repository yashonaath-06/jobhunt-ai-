import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { fileUrl, fileName, fileType } = await request.json()

    // Call local ATS engine or Gemini API
    const parsedData = await parseResumeWithAI(fileUrl, fileType)

    return NextResponse.json({ parsedData })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

async function parseResumeWithAI(fileUrl: string, fileType: string) {
  // Try Gemini free tier first
  const geminiKey = process.env.GEMINI_API_KEY

  if (geminiKey) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract structured resume data from this file URL: ${fileUrl}. Return JSON with: name, email, phone, linkedIn, location, summary, technicalSkills (array), softSkills (array), experience (array of {company, title, duration, description, achievements}), education (array of {institution, degree, field, year}), certifications (array), yearsExperience (number), achievements (array). Focus on SAP, cloud, support, AI automation skills.`
            }]
          }]
        })
      })

      const data = await response.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (e) {
      console.log('Gemini parsing failed, using fallback')
    }
  }

  // Fallback: return structured empty data with defaults
  return {
    name: '',
    email: '',
    phone: '',
    linkedIn: '',
    location: '',
    summary: '',
    technicalSkills: [],
    softSkills: [],
    experience: [],
    education: [],
    certifications: [],
    yearsExperience: 0,
    achievements: []
  }
}