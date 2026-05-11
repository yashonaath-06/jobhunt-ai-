import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { resumeData, jobDescription, company, jobTitle } = await request.json()

    const geminiKey = process.env.GEMINI_API_KEY

    if (!geminiKey) {
      return NextResponse.json({ 
        letter: generateBasicCoverLetter(resumeData, jobDescription, company, jobTitle),
        keyPoints: ['Basic cover letter generated'],
        wordCount: 250
      })
    }

    const prompt = `Write a professional cover letter for this candidate applying to ${jobTitle} at ${company}.

    RESUME: ${JSON.stringify(resumeData)}
    JOB DESCRIPTION: ${jobDescription}

    Rules:
    1. Keep it under 400 words
    2. Highlight 3 key matching skills
    3. Show enthusiasm for the company
    4. Include a call to action

    Return JSON: { letter (string), keyPoints (array of 3 strings), wordCount (number) }`

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    })

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return NextResponse.json(JSON.parse(jsonMatch[0]))
    }

    throw new Error('Failed to generate cover letter')
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

function generateBasicCoverLetter(resumeData: any, jobDescription: string, company: string, jobTitle: string) {
  return `Dear Hiring Manager,

I am writing to express my interest in the ${jobTitle} position at ${company}. With ${resumeData.yearsExperience || 'several'} years of experience in ${resumeData.technicalSkills?.slice(0, 3).join(', ') || 'relevant technologies'}, I am confident in my ability to contribute effectively to your team.

My background includes ${resumeData.experience?.[0]?.description || 'relevant professional experience'}. I am particularly drawn to ${company} because of its innovative approach and commitment to excellence.

I would welcome the opportunity to discuss how my skills and experience align with your needs. Thank you for considering my application.

Sincerely,
${resumeData.name || 'Candidate'}`
}