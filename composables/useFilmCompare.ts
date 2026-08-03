/** Session-Auswahl für den Vergleichsmodus (max. 3 Filme). */
const MAX_COMPARE = 3

export function useFilmCompare() {
  const selectedIds = useState<string[]>('film-compare-ids', () => [])

  const count = computed(() => selectedIds.value.length)
  const canAdd = computed(() => selectedIds.value.length < MAX_COMPARE)
  const canCompare = computed(() => selectedIds.value.length >= 2)
  const isFull = computed(() => selectedIds.value.length >= MAX_COMPARE)

  function isSelected(id: string): boolean {
    return selectedIds.value.includes(id)
  }

  function toggle(id: string) {
    if (isSelected(id)) {
      selectedIds.value = selectedIds.value.filter(item => item !== id)
      return
    }
    if (!canAdd.value) return
    selectedIds.value = [...selectedIds.value, id]
  }

  function clear() {
    selectedIds.value = []
  }

  function comparePath(): string {
    const ids = selectedIds.value.join(',')
    return `/database/compare?ids=${encodeURIComponent(ids)}`
  }

  return {
    selectedIds,
    count,
    canAdd,
    canCompare,
    isFull,
    max: MAX_COMPARE,
    isSelected,
    toggle,
    clear,
    comparePath,
  }
}
