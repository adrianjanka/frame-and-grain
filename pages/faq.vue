<script setup lang="ts">
import { FAQ_ITEMS } from '~/data/faq'

useSeoPage({
  title: 'FAQ – Häufige Fragen',
  description:
    'Antworten zu latenta.dev: Filmempfehlung, KI-Bildanalyse, Filmstock-Datenbank, Vergleichsmodus und Entwicklungsassistent für Analog-Einsteiger:innen.',
  path: '/faq',
})

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
})
</script>

<template>
  <div class="motion-fade-up mx-auto max-w-lg px-6 pb-16 pt-8 sm:max-w-xl sm:px-8 sm:pt-10">
    <h1 class="font-display text-[2rem] uppercase leading-none text-text">
      FAQ
    </h1>
    <p class="mt-4 text-sm leading-relaxed text-text-muted">
      Häufige Fragen zu latenta.dev – Filmwahl, KI-Bildanalyse, Datenbank und Labor.
    </p>

    <div class="mt-10 space-y-3">
      <details
        v-for="(item, index) in FAQ_ITEMS"
        :key="item.question"
        class="group rounded-lg border border-border bg-surface-elevated px-4 py-1 open:pb-4"
        :open="index === 0"
      >
        <summary
          class="cursor-pointer list-none py-3 font-semibold text-text marker:content-none [&::-webkit-details-marker]:hidden"
        >
          <span class="flex items-start justify-between gap-3">
            <span>{{ item.question }}</span>
            <span
              class="shrink-0 text-text-muted transition group-open:rotate-45"
              aria-hidden="true"
            >+</span>
          </span>
        </summary>
        <p class="text-sm leading-relaxed text-text-muted">
          {{ item.answer }}
        </p>
      </details>
    </div>

    <NuxtLink
      to="/"
      class="mt-12 inline-flex text-sm text-text-muted transition hover:text-text"
    >
      ← Zur Startseite
    </NuxtLink>
  </div>
</template>
