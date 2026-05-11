import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { jobDescription, resumeData, jobTitle } = await request.json()

    const geminiKey = process.env.GEMINI_API_KEY

    if (!geminiKey) {
      return NextResponse.json(generateBasicInterviewPrep(jobTitle, resumeData))
    }

    const prompt = `Generate interview preparation for ${jobTitle}.

    RESUME: ${JSON.stringify(resumeData)}
    JOB: ${jobDescription}

    Return JSON with:
    - technicalQuestions: array of {question, context, suggestedAnswer, difficulty}
    - behavioralQuestions: array of {question, context, suggestedAnswer, difficulty}
    - companySpecific: array of {question, context}
    - questionsToAsk: array of strings
    - skillGaps: array of strings
    - preparationPlan: array of strings (30-day plan)`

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

    throw new Error('Failed to generate interview prep')
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

function generateBasicInterviewPrep(jobTitle: string, resumeData: any) {
  return {
    technicalQuestions: [
      { question: `Describe your experience with ${resumeData.technicalSkills?.[0] || 'relevant technologies'}`, context: 'Core skill assessment', suggestedAnswer: 'Focus on specific projects and outcomes', difficulty: 'medium' },
      { question: 'How do you handle production incidents?', context: 'Support role assessment', suggestedAnswer: 'Describe your incident management process', difficulty: 'medium' },
      { question: 'Explain a complex technical problem you solved', context: 'Problem-solving ability', suggestedAnswer: 'Use STAR method', difficulty: 'hard' },
    ],
    behavioralQuestions: [
      { question: 'Tell me about a time you had to learn a new technology quickly', context: 'Adaptability', suggestedAnswer: 'Show willingness to learn', difficulty: 'medium' },
      { question: 'How do you prioritize multiple urgent tasks?', context: 'Time management', suggestedAnswer: 'Discuss your prioritization framework', difficulty: 'medium' },
    ],
    companySpecific: [
      { question: 'Why do you want to work here?', context: 'Motivation assessment' },
    ],
    questionsToAsk: [
      'What does success look like in this role in the first 90 days?',
      'How does the team handle on-call rotations?',
      'What technologies are you planning to adopt in the next year?',
    ],
    skillGaps: ['Advanced cloud architecture', 'Kubernetes administration'],
    preparationPlan: [
      'Week 1: Review core technical skills and practice coding problems',
      'Week 2: Research company products and recent news',
      'Week 3: Practice behavioral questions with STAR method',
      'Week 4: Mock interviews and final preparation',
    ]
  }
}