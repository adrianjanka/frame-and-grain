<script setup lang="ts">
import tagDefinitions from '~/data/stimmungs-tags.json'
import { answersToTagSlugs } from '~/data/questionnaire'
import type { QuestionnaireAnswers } from '~/data/questionnaire'
import type { FilmRecommendation } from '~/utils/recommendation'
import type { StimmungsTag } from '~/types/filmstock'

const props = withDefaults(
  defineProps<{
    recommendation: FilmRecommendation
    answers: QuestionnaireAnswers
    rank?: number
  }>(),
  {
    rank: 0,
  },
)

const colorBars = [
  'bg-latenta-varnish',
  'bg-latenta-sugar',
  'bg-latenta-evening',
]

const SLUG_TO_NAME = Object.fromEntries(
  tagDefinitions.map(tag => [tag.slug, tag.name]),
) as Record<string, string>

function tagSlug(tag: string | StimmungsTag): string {
  return typeof tag === 'string' ? tag : tag.slug
}

function tagName(tag: string | StimmungsTag): string {
  if (typeof tag === 'string') return SLUG_TO_NAME[tag] ?? tag
  return tag.name || SLUG_TO_NAME[tag.slug] || tag.slug
}

const displayTags = computed(() => {
  const desired = answersToTagSlugs(props.answers)
  const filmTags = props.recommendation.filmstock.stimmungs_tags ?? []
  const resolved = filmTags.map(tag => ({
    slug: tagSlug(tag),
    name: tagName(tag),
  }))

  const matched = resolved.filter(tag => desired.includes(tag.slug))
  const tags = matched.length > 0 ? matched : resolved
  return tags.slice(0, 3)
})

const primaryReason = computed(() => {
  if (props.recommendation.reasons.length > 0) {
    return props.recommendation.reasons[0]
  }
  return props.recommendation.filmstock.beschreibung
})
</script>

<template>
  <NuxtLink
    :to="`/database/${recommendation.filmstock.id}`"
    class="block overflow-hidden rounded-card bg-white text-latenta-bighorn shadow-[0_4px_14px_rgba(30,21,16,0.08)] transition duration-200 hover:-translate-y-0.5 hover:opacity-95 dark:bg-latenta-subtle dark:shadow-none"
    :class="{
      'dark:opacity-90': rank === 1,
      'dark:opacity-80': rank === 2,
    }"
  >
    <div class="flex h-3.5">
      <div
        v-for="(bar, index) in colorBars"
        :key="index"
        class="flex-1"
        :class="bar"
      />
    </div>
    <div class="p-5">
      <h3 class="font-display text-xl uppercase leading-tight">
        {{ recommendation.filmstock.hersteller }}
        {{ recommendation.filmstock.name }}
      </h3>
      <p class="mt-2.5 text-[13px] leading-relaxed text-latenta-muted-light">
        {{ primaryReason }}
      </p>
      <div v-if="displayTags.length" class="mt-3.5 flex flex-wrap gap-2">
        <SharedAppTag
          v-for="tag in displayTags"
          :key="tag.slug"
          :label="tag.name"
          :variant="recommendation.filmstock.typ === 's_w' ? 'category' : 'default'"
          class="!px-2.5 !py-1 !text-[11px]"
        />
      </div>
    </div>
  </NuxtLink>
</template>
