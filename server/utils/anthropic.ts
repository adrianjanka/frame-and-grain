/**
 * Anthropic Claude Vision für Weg B (KI-Bildanalyse).
 * API-Key bleibt ausschliesslich serverseitig (runtimeConfig).
 */
import type {
  LightAnswer,
  LocationAnswer,
  MoodAnswer,
  MotivAnswer,
  QuestionnaireAnswers,
  TypAnswer,
} from '~/data/questionnaire'

export type ImageMediaType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'

export interface ImageAnalysisResult {
  answers: QuestionnaireAnswers
  summary: string
}

const DEFAULT_MODEL = 'claude-sonnet-4-6'

const ALLOWED_TYP: TypAnswer[] = ['farbe', 's_w', 'unsure']
const ALLOWED_LOCATION: LocationAnswer[] = ['draussen', 'drinnen', 'beides']
const ALLOWED_LIGHT: LightAnswer[] = ['hell', 'bewoelkt', 'wenig_licht']
const ALLOWED_MOOD: MoodAnswer[] = ['warm', 'lebhaft', 'nostalgisch', 'klassisch']
const ALLOWED_MOTIV: MotivAnswer[] = ['menschen', 'landschaft', 'strasse', 'alltag']

function pickEnum<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return typeof value === 'string' && (allowed as string[]).includes(value)
    ? (value as T)
    : fallback
}

function getApiKey(): string {
  const config = useRuntimeConfig()
  const key = config.anthropicApiKey as string | undefined
  if (!key) {
    throw createError({
      statusCode: 503,
      statusMessage: 'KI-Bildanalyse nicht konfiguriert (ANTHROPIC_API_KEY fehlt)',
    })
  }
  return key
}

/** Validiert und normalisiert die Claude-Antwort auf QuestionnaireAnswers. */
export function validateImageAnalysis(raw: unknown): ImageAnalysisResult {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const answersRaw = (data.answers && typeof data.answers === 'object'
    ? data.answers
    : data) as Record<string, unknown>

  const answers: QuestionnaireAnswers = {
    typ: pickEnum(answersRaw.typ, ALLOWED_TYP, 'unsure'),
    location: pickEnum(answersRaw.location, ALLOWED_LOCATION, 'beides'),
    light: pickEnum(answersRaw.light, ALLOWED_LIGHT, 'bewoelkt'),
    mood: pickEnum(answersRaw.mood, ALLOWED_MOOD, 'klassisch'),
    motiv: pickEnum(answersRaw.motiv, ALLOWED_MOTIV, 'alltag'),
    format: '35mm',
  }

  const summary = typeof data.summary === 'string' && data.summary.trim()
    ? data.summary.trim().slice(0, 400)
    : 'Das Bild wurde analysiert – hier sind passende Film-Empfehlungen.'

  return { answers, summary }
}

/**
 * Analysiert ein Bild mit Claude Vision und mappt auf Fragebogen-Antworten.
 */
export async function analyzeImageWithClaude(
  imageBase64: string,
  mediaType: ImageMediaType,
): Promise<ImageAnalysisResult> {
  const apiKey = getApiKey()

  const prompt = `Du bist Expert:in für Analogfotografie und hilfst Einsteiger:innen bei der Filmwahl.

Analysiere das hochgeladene Foto (Motiv, Licht, Farben/Stimmung) und leite daraus Fragebogen-Antworten ab.

Antworte NUR mit validem JSON (kein Markdown, keine Erklärung ausserhalb des JSON):

{
  "summary": "1-2 kurze Sätze auf Deutsch: was du im Bild siehst und warum dieser Look zu bestimmten Filmen passt",
  "answers": {
    "typ": "farbe|s_w|unsure",
    "location": "draussen|drinnen|beides",
    "light": "hell|bewoelkt|wenig_licht",
    "mood": "warm|lebhaft|nostalgisch|klassisch",
    "motiv": "menschen|landschaft|strasse|alltag",
    "format": "35mm"
  }
}

Regeln:
- format ist immer "35mm"
- typ: "farbe" bei klar farbigem Look, "s_w" nur wenn das Bild schwarzweiss wirkt oder stark monochrom; sonst "unsure" wenn beides passen würde
- light: hell = starkes Sonnenlicht/kontrastreiches Tageslicht; bewoelkt = weiches, diffuses Licht; wenig_licht = Abend, Nacht, dunkle Innenräume
- mood: warm = natürliche/warme Töne; lebhaft = knallig/satt; nostalgisch = gedämpft/retro; klassisch = klar/dokumentarisch
- motiv: das dominante Motiv wählen; bei Gemischtem "alltag"
- summary: verständlich für Einsteiger, ohne Fachjargon`

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL ?? DEFAULT_MODEL,
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    console.error('[analyze-image] Anthropic error:', response.status, err.slice(0, 200))
    throw createError({
      statusCode: 502,
      statusMessage: 'KI-Bildanalyse fehlgeschlagen',
    })
  }

  const data = await response.json() as {
    content?: Array<{ type: string, text?: string }>
  }
  const text = data.content?.find(block => block.type === 'text')?.text ?? ''
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) {
    throw createError({
      statusCode: 502,
      statusMessage: 'KI-Antwort konnte nicht gelesen werden',
    })
  }

  try {
    return validateImageAnalysis(JSON.parse(match[0]))
  }
  catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'KI-Antwort ungültig',
    })
  }
}
