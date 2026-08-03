<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const statusCode = computed(() => props.error?.statusCode ?? 500)

const title = computed(() => {
  if (statusCode.value === 404) return 'Seite nicht gefunden'
  if (statusCode.value === 403) return 'Kein Zugriff'
  return 'Etwas ist schiefgelaufen'
})

const description = computed(() => {
  if (statusCode.value === 404) {
    return 'Diese Seite gibt es nicht – vielleicht stimmt der Link nicht, oder der Film ist nicht published.'
  }
  if (props.error?.statusMessage) {
    return props.error.statusMessage
  }
  return 'Bitte versuch es noch einmal oder geh zurück zur Startseite.'
})

useSeoPage({
  title: () => `${statusCode.value} – ${title.value}`,
  description: () => description.value,
})

function goHome() {
  clearError({ redirect: '/' })
}

function goBack() {
  clearError({ redirect: '/database' })
}
</script>

<template>
  <NuxtLayout>
    <div class="motion-fade-up mx-auto max-w-lg px-6 pb-16 pt-12 text-center sm:max-w-xl sm:px-8 sm:pt-16">
      <p class="text-xs font-semibold uppercase tracking-[0.12em] text-latenta-varnish dark:text-text-muted">
        Fehler {{ statusCode }}
      </p>
      <h1 class="mt-4 font-display text-4xl uppercase leading-none text-text sm:text-5xl">
        {{ title }}
      </h1>
      <p class="mt-5 text-[15px] leading-relaxed text-text-muted">
        {{ description }}
      </p>

      <div class="mt-10 flex flex-col gap-3.5 sm:flex-row sm:justify-center">
        <SharedAppButton variant="primary" class="w-full sm:w-auto" @click="goHome">
          Zur Startseite
        </SharedAppButton>
        <SharedAppButton
          v-if="statusCode === 404"
          variant="secondary"
          class="w-full sm:w-auto"
          @click="goBack"
        >
          Zur Datenbank
        </SharedAppButton>
      </div>
    </div>
  </NuxtLayout>
</template>
