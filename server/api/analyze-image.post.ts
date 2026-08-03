/**
 * Weg B: KI-Bildanalyse → QuestionnaireAnswers → bestehender Matcher.
 * Body: { imageBase64, mediaType }
 */
import {
  analyzeImageWithClaude,
  type ImageMediaType,
} from '~/server/utils/anthropic'
import { loadPublishedFilmstocks } from '~/server/utils/filmstocks'
import { recommendFilms } from '~/utils/recommendation'
import type { AnalyzeImageResponse } from '~/types/analyze-image'

const ALLOWED_MEDIA: ImageMediaType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

/** ~4 MB Base64-Payload (Zeichenlänge) */
const MAX_BASE64_LENGTH = 4 * 1024 * 1024

export default defineEventHandler(async (event): Promise<AnalyzeImageResponse> => {
  const body = await readBody<{
    imageBase64?: string
    mediaType?: string
  }>(event)

  const imageBase64 = typeof body?.imageBase64 === 'string'
    ? body.imageBase64.replace(/^data:[^;]+;base64,/, '').trim()
    : ''

  if (!imageBase64) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bild fehlt (imageBase64)',
    })
  }

  if (imageBase64.length > MAX_BASE64_LENGTH) {
    throw createError({
      statusCode: 413,
      statusMessage: 'Bild zu gross (max. ca. 3 MB)',
    })
  }

  const mediaType = (body?.mediaType ?? 'image/jpeg') as ImageMediaType
  if (!ALLOWED_MEDIA.includes(mediaType)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ungültiger Bildtyp (JPEG, PNG, WebP oder GIF)',
    })
  }

  const { answers, summary } = await analyzeImageWithClaude(imageBase64, mediaType)
  const { data: filmstocks, source } = await loadPublishedFilmstocks()
  const recommendations = recommendFilms(filmstocks, answers, 3)

  return {
    answers,
    summary,
    recommendations,
    source,
  }
})
