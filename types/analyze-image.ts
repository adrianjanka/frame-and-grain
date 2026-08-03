import type { QuestionnaireAnswers } from '~/data/questionnaire'
import type { FilmRecommendation } from '~/utils/recommendation'

export type FilmstockSource = 'directus' | 'mock'

/** Response von POST /api/analyze-image (Weg B) */
export interface AnalyzeImageResponse {
  answers: QuestionnaireAnswers
  summary: string
  recommendations: FilmRecommendation[]
  source: FilmstockSource
}
