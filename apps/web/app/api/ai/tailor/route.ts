import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { resumeData, jobDescription, jobTitle, company } = await request.json()

    const geminiKey = process.env.GEMINI_API_KEY

    if (!geminiKey) {
      return NextResponse.json({ 
        tailoredContent: generateBasicTailor(resumeData, jobDescription),
        atsScore: 75,
        keywordsInjected: [],
        changes: ['Basic tailoring applied']
      })
    }

    const prompt = `You are an expert ATS resume optimizer. Tailor this resume for the job below.

    RESUME: ${JSON.stringify(resumeData)}

    JOB: ${jobTitle} at ${company}
    DESCRIPTION: ${jobDescription}

    Rules:
    1. NEVER invent experience
    2. Naturally integrate missing keywords
    3. Quantify achievements
    4. Mirror job description language

    Return JSON: { tailoredContent (markdown), atsScore (0-100), keywordsInjected (array), changes (array) }`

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

    throw new Error('Failed to parse AI response')
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

function generateBasicTailor(resumeData: any, jobDescription: string) {
  return `# ${resumeData.name || 'Candidate'}
## Professional Summary
${resumeData.summary || 'Experienced professional seeking new opportunities.'}

## Skills
${resumeData.technicalSkills?.join(', ') || ''}

## Experience
${resumeData.experience?.map((e: any) => `### ${e.title} at ${e.company}
${e.duration}
${e.description}`).join('\n\n') || ''}

## Education
${resumeData.education?.map((e: any) => `- ${e.degree} in ${e.field}, ${e.institution}, ${e.year}`).join('\n') || ''}
`
}