<script setup lang="ts">
import type { AnalyzeImageResponse } from '~/types/analyze-image'

const emit = defineEmits<{
  analyzed: [result: AnalyzeImageResponse]
  back: []
  error: [message: string]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const previewUrl = ref<string | null>(null)
const preparedBase64 = ref<string | null>(null)
const mediaType = ref<'image/jpeg'>('image/jpeg')
const analyzing = ref(false)
const dragOver = ref(false)
const localError = ref<string | null>(null)

const MAX_SOURCE_BYTES = 8 * 1024 * 1024
const MAX_EDGE = 1280
const JPEG_QUALITY = 0.85

onBeforeUnmount(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})

function openPicker() {
  fileInput.value?.click()
}

function clearImage() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = null
  preparedBase64.value = null
  localError.value = null
  if (fileInput.value) fileInput.value.value = ''
}

async function handleFiles(files: FileList | null) {
  localError.value = null
  const file = files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    localError.value = 'Bitte eine Bilddatei wählen (JPEG, PNG oder WebP).'
    return
  }

  if (file.size > MAX_SOURCE_BYTES) {
    localError.value = 'Bild zu gross – bitte unter 8 MB bleiben.'
    return
  }

  try {
    const { dataUrl, base64 } = await resizeToJpeg(file)
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = dataUrl
    preparedBase64.value = base64
    mediaType.value = 'image/jpeg'
  }
  catch {
    localError.value = 'Bild konnte nicht geladen werden.'
  }
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  void handleFiles(input.files)
}

function onDrop(event: DragEvent) {
  dragOver.value = false
  void handleFiles(event.dataTransfer?.files ?? null)
}

/** Verkleinert das Bild clientseitig (längste Seite ≤ 1280 px) und liefert JPEG-Base64. */
function resizeToJpeg(file: File): Promise<{ dataUrl: string, base64: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        let { width, height } = img
        const longest = Math.max(width, height)
        if (longest > MAX_EDGE) {
          const scale = MAX_EDGE / longest
          width = Math.round(width * scale)
          height = Math.round(height * scale)
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          URL.revokeObjectURL(objectUrl)
          reject(new Error('canvas'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY)
        URL.revokeObjectURL(objectUrl)
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '')
        resolve({ dataUrl, base64 })
      }
      catch (err) {
        URL.revokeObjectURL(objectUrl)
        reject(err)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('load'))
    }
    img.src = objectUrl
  })
}

async function analyze() {
  if (!preparedBase64.value || analyzing.value) return

  analyzing.value = true
  localError.value = null

  try {
    const result = await $fetch<AnalyzeImageResponse>('/api/analyze-image', {
      method: 'POST',
      body: {
        imageBase64: preparedBase64.value,
        mediaType: mediaType.value,
      },
    })
    emit('analyzed', result)
  }
  catch (err: unknown) {
    const message = extractErrorMessage(err)
    localError.value = message
    emit('error', message)
  }
  finally {
    analyzing.value = false
  }
}

function extractErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'data' in err) {
    const data = (err as { data?: { statusMessage?: string, message?: string } }).data
    if (data?.statusMessage) return data.statusMessage
    if (data?.message) return data.message
  }
  if (err && typeof err === 'object' && 'statusMessage' in err) {
    const msg = (err as { statusMessage?: string }).statusMessage
    if (msg) return msg
  }
  return 'Analyse fehlgeschlagen. Bitte später erneut versuchen.'
}
</script>

<template>
  <!-- Während der KI-Analyse: Skeleton analog zum Ergebnis-Screen -->
  <DecisionHelperResultLoadingSkeleton
    v-if="analyzing"
    label="Via Bildanalyse"
    title="Bild wird analysiert…"
    hint="Die KI erkennt Licht, Stimmung und Motiv – danach matchen wir passende Filme."
  />

  <div v-else class="flex min-h-[calc(100vh-8rem)] flex-col">
    <div class="motion-fade-up mx-auto w-full max-w-lg flex-1 px-6 pb-40 pt-8 sm:px-8 sm:pt-10">
      <p class="text-xs font-semibold uppercase tracking-[0.12em] text-latenta-varnish dark:text-text-muted">
        Weg B · KI-Bildanalyse
      </p>
      <h1 class="mt-3 font-display text-3xl uppercase leading-none text-text sm:text-4xl">
        Foto hochladen
      </h1>
      <p class="mt-4 text-sm leading-relaxed text-text-muted">
        Lade ein Foto hoch, das den Look trifft, den du suchst.
        Die KI leitet Licht, Stimmung und Motiv ab – dein Bild wird nicht gespeichert.
      </p>

      <input
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        class="sr-only"
        @change="onFileChange"
      >

      <div
        class="mt-8 flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 transition"
        :class="dragOver
          ? 'border-latenta-varnish bg-surface-elevated'
          : 'border-border-strong hover:border-latenta-varnish/70'"
        role="button"
        tabindex="0"
        @click="openPicker"
        @keydown.enter.prevent="openPicker"
        @keydown.space.prevent="openPicker"
        @dragover.prevent="dragOver = true"
        @dragleave.prevent="dragOver = false"
        @drop.prevent="onDrop"
      >
        <img
          v-if="previewUrl"
          :src="previewUrl"
          alt="Vorschau des hochgeladenen Fotos"
          class="max-h-64 w-full rounded object-contain"
        >
        <template v-else>
          <p class="font-display text-xl uppercase text-text">
            Bild wählen
          </p>
          <p class="mt-2 text-center text-sm text-text-muted">
            Tippen oder Datei hierher ziehen
          </p>
        </template>
      </div>

      <button
        v-if="previewUrl"
        type="button"
        class="mt-3 text-sm text-text-muted underline-offset-2 hover:underline"
        @click.stop="clearImage"
      >
        Anderes Bild wählen
      </button>

      <p v-if="localError" class="mt-4 text-sm text-latenta-varnish" role="alert">
        {{ localError }}
      </p>

      <p class="mt-6 text-xs leading-relaxed text-text-subtle">
        Das Bild wird zur Analyse an die Anthropic API (Claude) gesendet und nicht bei uns gespeichert.
        Keine Fotos mit sensiblen Personendaten Dritter ohne Einwilligung.
        Siehe
        <NuxtLink to="/datenschutz" class="underline-offset-2 hover:underline">
          Datenschutz
        </NuxtLink>.
      </p>
    </div>

    <div
      class="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-surface from-30% to-transparent px-6 pb-8 pt-6 sm:px-8"
    >
      <div class="mx-auto flex max-w-lg gap-3.5">
        <SharedAppButton variant="secondary" class="flex-1" @click="emit('back')">
          Zurück
        </SharedAppButton>
        <SharedAppButton
          variant="primary"
          class="flex-[1.4]"
          :disabled="!preparedBase64"
          @click="analyze"
        >
          Analysieren
        </SharedAppButton>
      </div>
    </div>
  </div>
</template>
