<script setup lang="ts">
import type { QuestionnaireAnswers } from '~/data/questionnaire'
import type { AnalyzeImageResponse } from '~/types/analyze-image'
import type { FilmRecommendation } from '~/utils/recommendation'

useSeoPage({
  title: 'Film Decision Helper',
  description:
    'Analogfilm empfehlen lassen: in sechs Fragen oder per KI-Bildanalyse. Top-3-Empfehlungen aus published 35mm-Filmstocks.',
  path: '/decision-helper',
})

type View = 'choose' | 'questionnaire' | 'upload' | 'loading' | 'results' | 'empty'
type ResultMode = 'questionnaire' | 'image'

const view = ref<View>('choose')
const resultMode = ref<ResultMode>('questionnaire')
const answers = ref<QuestionnaireAnswers | null>(null)
const recommendations = ref<FilmRecommendation[]>([])
const analysisSummary = ref<string | null>(null)

const { getRecommendationsFromAnswers, source, error } = useFilmRecommendation()

function handleChoose(path: 'questionnaire' | 'image') {
  analysisSummary.value = null
  view.value = path === 'questionnaire' ? 'questionnaire' : 'upload'
}

async function handleComplete(completedAnswers: QuestionnaireAnswers) {
  resultMode.value = 'questionnaire'
  answers.value = completedAnswers
  analysisSummary.value = null
  view.value = 'loading'

  try {
    const results = await getRecommendationsFromAnswers(completedAnswers)
    recommendations.value = results
    view.value = results.length > 0 ? 'results' : 'empty'
  }
  catch {
    view.value = 'empty'
  }
}

function handleAnalyzed(result: AnalyzeImageResponse) {
  resultMode.value = 'image'
  answers.value = result.answers
  analysisSummary.value = result.summary
  recommendations.value = result.recommendations
  view.value = result.recommendations.length > 0 ? 'results' : 'empty'
}

function handleRestart() {
  answers.value = null
  recommendations.value = []
  analysisSummary.value = null
  resultMode.value = 'questionnaire'
  view.value = 'choose'
}
</script>

<template>
  <div>
    <DecisionHelperPathChooser
      v-if="view === 'choose'"
      @choose="handleChoose"
    />

    <DecisionHelperQuestionnaireFlow
      v-else-if="view === 'questionnaire'"
      @complete="handleComplete"
    />

    <DecisionHelperImageUploadFlow
      v-else-if="view === 'upload'"
      @analyzed="handleAnalyzed"
      @back="view = 'choose'"
    />

    <DecisionHelperResultLoadingSkeleton
      v-else-if="view === 'loading'"
      label="Einen Moment"
      title="Filme werden gematcht…"
      hint="Deine Antworten werden mit unserer Filmstock-Datenbank abgeglichen."
    />

    <DecisionHelperResultList
      v-else-if="view === 'results' && answers"
      :recommendations="recommendations"
      :answers="answers"
      :summary="analysisSummary"
      :mode="resultMode"
      @restart="handleRestart"
    />

    <div
      v-else-if="view === 'empty'"
      class="mx-auto max-w-lg px-6 py-12 text-center sm:px-8"
    >
      <h2 class="font-display text-3xl uppercase text-text">
        Keine passenden Filme
      </h2>
      <p class="mt-4 text-text-muted">
        Für diese Kombination haben wir leider keine Treffer. Versuch es mit einem anderen Weg.
      </p>
      <p v-if="analysisSummary" class="mt-3 text-sm text-text-subtle">
        {{ analysisSummary }}
      </p>
      <p v-if="error" class="mt-2 text-xs text-text-subtle">
        {{ error }} (Quelle: {{ source }})
      </p>
      <SharedAppButton variant="primary" class="mt-8" @click="handleRestart">
        Nochmal starten
      </SharedAppButton>
    </div>
  </div>
</template>
