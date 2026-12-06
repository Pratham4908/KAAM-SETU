import 'jsr:@supabase/functions-js/edge-runtime.d.ts'

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const GEMINI_MODEL = 'gemini-2.5-flash'
const MAX_PROMPT_CHARS = 3000

const ALLOWED_CATEGORIES = [
  'electrical',
  'plumbing',
  'masonry',
  'carpentry',
  'painting',
  'hvac-solar',
  'welding',
  'flooring',
] as const

interface GeminiRequestBody {
  action?:
    | 'generate_worker_profile'
    | 'enhance_portfolio_project'
    | 'recommend_workers'
    | 'recommend_jobs_and_pitch'
  locale?: 'en' | 'hi' | 'mr'
  description?: string
  projectNotes?: string
  requirement?: string
  workers?: Array<{
    id: string
    name: string
    categoryId: string
    tradeTitle: string
    city: string
    experienceYears: number
    dailyRateInr: number
    availability: string
    rating: number
    reviewCount: number
    portfolioCount: number
    skills: string[]
  }>
  worker?: {
    fullName: string
    categoryId: string
    tradeTitle: string
    city: string
    experienceYears: number
    dailyRateInr: number
    skills: string[]
  }
  job?: {
    id: string
    title: string
    categoryId: string
    description: string
    city: string
    budgetInr: number
    budgetType: string
    requiredSkills: string[]
  }
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  })
}

function buildPromptAndSchema(body: GeminiRequestBody): {
  prompt: string
  responseSchema: Record<string, unknown>
} | null {
  const localeName =
    body.locale === 'hi' ? 'Hindi (clear Hinglish/Devanagari-friendly phrasing)' : body.locale === 'mr' ? 'Marathi' : 'English'

  switch (body.action) {
    case 'generate_worker_profile': {
      const text = String(body.description ?? '').trim().slice(0, MAX_PROMPT_CHARS)
      if (text.length < 8) return null
      return {
        prompt: `You are KAAM-SETU AI Onboarding Assistant for India's skilled informal workforce.
Convert the worker's spoken or typed description into a structured professional profile.
Worker input: """${text}"""
Output language for bio & tradeTitle: ${localeName}. Keep technical skill tags concise and clear.
categoryId MUST be one of: ${ALLOWED_CATEGORIES.join(', ')}.
preferredWorkType MUST be one of: Daily Wage, Contract / Project, Full-Time Site, Emergency / On-Call.`,
        responseSchema: {
          type: 'OBJECT',
          properties: {
            categoryId: { type: 'STRING' },
            tradeTitle: { type: 'STRING' },
            skills: { type: 'ARRAY', items: { type: 'STRING' } },
            experienceYears: { type: 'INTEGER' },
            dailyRateInr: { type: 'INTEGER' },
            preferredWorkType: { type: 'STRING' },
            city: { type: 'STRING' },
            locality: { type: 'STRING' },
            languages: { type: 'ARRAY', items: { type: 'STRING' } },
            bio: { type: 'STRING' },
          },
          required: ['categoryId', 'tradeTitle', 'skills', 'experienceYears', 'dailyRateInr', 'preferredWorkType', 'languages', 'bio'],
        },
      }
    }

    case 'enhance_portfolio_project': {
      const notes = String(body.projectNotes ?? '').trim().slice(0, MAX_PROMPT_CHARS)
      if (notes.length < 8) return null
      return {
        prompt: `You are KAAM-SETU AI Portfolio Assistant.
Turn a skilled worker's rough project notes into a trustworthy, clear portfolio showcase entry for homeowners and contractors in India.
Input notes: """${notes}"""
Language preference: ${localeName}.`,
        responseSchema: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            workCategory: { type: 'STRING' },
            duration: { type: 'STRING' },
            summary: { type: 'STRING' },
            verificationTip: { type: 'STRING' },
          },
          required: ['title', 'workCategory', 'duration', 'summary', 'verificationTip'],
        },
      }
    }

    case 'recommend_workers': {
      const requirement = String(body.requirement ?? '').trim().slice(0, MAX_PROMPT_CHARS)
      const workers = Array.isArray(body.workers) ? body.workers.slice(0, 20) : []
      if (requirement.length < 3 || workers.length === 0) return null
      return {
        prompt: `You are KAAM-SETU AI Hiring & Skill Matcher.
Evaluate the customer's requirement and return up to 4 genuinely matching workers.
STRICT RELEVANCE RULES:
1. NEVER recommend workers from an unrelated trade just to fill slots (for example, do NOT recommend an electrician for a plumber requirement, or a painter for a carpentry requirement).
2. Only include workers whose categoryId, tradeTitle, or skills truly fit the requirement and deserve a matchScore >= 55.
3. If NO candidate matches the requested trade or skills, return an empty recommendations array [] and explain clearly in summary that no matching worker is registered for that trade yet.
Customer requirement: """${requirement}"""
Candidate workers JSON: ${JSON.stringify(workers)}
Response language for summary and reasons: ${localeName}.`,
        responseSchema: {
          type: 'OBJECT',
          properties: {
            summary: { type: 'STRING' },
            recommendations: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  workerId: { type: 'STRING' },
                  matchScore: { type: 'INTEGER' },
                  reason: { type: 'STRING' },
                },
                required: ['workerId', 'matchScore', 'reason'],
              },
            },
          },
          required: ['summary', 'recommendations'],
        },
      }
    }

    case 'recommend_jobs_and_pitch': {
      if (!body.worker || !body.job) return null
      return {
        prompt: `You are KAAM-SETU AI Career & Application Coach.
Help this skilled worker evaluate how well this job matches their profile and draft a polite, concise, trustworthy cover note (20-55 words) plus a suggested rate in INR.
Worker: ${JSON.stringify(body.worker)}
Job: ${JSON.stringify(body.job)}
Language preference: ${localeName}.`,
        responseSchema: {
          type: 'OBJECT',
          properties: {
            fitScore: { type: 'INTEGER' },
            fitReason: { type: 'STRING' },
            suggestedRateInr: { type: 'INTEGER' },
            coverNote: { type: 'STRING' },
          },
          required: ['fitScore', 'fitReason', 'suggestedRateInr', 'coverNote'],
        },
      }
    }

    default:
      return null
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405)
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY')
  if (!apiKey) {
    return jsonResponse({
      ok: false,
      source: 'unconfigured',
      reason: 'GEMINI_API_KEY_NOT_CONFIGURED',
    })
  }

  let body: GeminiRequestBody
  try {
    body = (await req.json()) as GeminiRequestBody
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400)
  }

  const spec = buildPromptAndSchema(body)
  if (!spec) {
    return jsonResponse({ ok: false, error: 'Invalid or incomplete AI request parameters' }, 400)
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: spec.prompt }] }],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: 'application/json',
          responseSchema: spec.responseSchema,
        },
      }),
    })

    if (!upstream.ok) {
      return jsonResponse({
        ok: false,
        source: 'upstream_error',
        status: upstream.status,
      })
    }

    const geminiPayload = (await upstream.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> }
      }>
    }
    const rawText = geminiPayload.candidates?.[0]?.content?.parts?.[0]?.text
    if (!rawText) {
      return jsonResponse({ ok: false, source: 'empty_response' })
    }

    const parsedData = JSON.parse(rawText) as unknown
    return jsonResponse({
      ok: true,
      source: GEMINI_MODEL,
      data: parsedData,
    })
  } catch {
    return jsonResponse({ ok: false, source: 'request_failed' })
  }
})
