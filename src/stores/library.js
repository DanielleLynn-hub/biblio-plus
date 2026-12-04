// Bibliothèque personnelle du lecteur : statut de lecture, progression, note, avis et objectif annuel.
// Tout est conservé dans localStorage (clé biblio:library) et relu de façon défensive.
import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

const KEY = 'biblio:library'

export const STATUSES = [
  { value: 'reading', label: 'En cours' },
  { value: 'to-read', label: 'À lire' },
  { value: 'read', label: 'Lu' },
]
const isStatus = (value) => STATUSES.some((status) => status.value === value)
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!raw || typeof raw !== 'object') return { entries: {}, goal: 12 }
    const entries = {}
    for (const [id, entry] of Object.entries(raw.entries ?? {})) {
      if (!entry || typeof entry !== 'object') continue
      entries[id] = {
        status: isStatus(entry.status) ? entry.status : null,
        progress: clamp(Number(entry.progress) || 0, 0, 100),
        rating: clamp(Math.round(Number(entry.rating) || 0), 0, 5),
        review: typeof entry.review === 'string' ? entry.review : '',
        reviewedAt: entry.reviewedAt ?? null,
        startedAt: entry.startedAt ?? null,
        finishedAt: entry.finishedAt ?? null,
        updatedAt: entry.updatedAt ?? null,
      }
    }
    const goal = clamp(Math.round(Number(raw.goal) || 12), 1, 365)
    return { entries, goal }
  } catch {
    return { entries: {}, goal: 12 }
  }
}

const blank = () => ({
  status: null, progress: 0, rating: 0, review: '', reviewedAt: null, startedAt: null, finishedAt: null, updatedAt: null,
})

export const useLibraryStore = defineStore('library', () => {
  const initial = read()
  const entries = ref(initial.entries)
  const goal = ref(initial.goal)

  function entry(id) {
    return entries.value[id] ?? null
  }

  /** Applique une modification à l'entrée d'un livre (créée au besoin) et horodate le changement. */
  function update(id, patch, now = new Date()) {
    const current = entries.value[id] ?? blank()
    const next = { ...current, ...patch, updatedAt: now.toISOString() }
    const empty = !next.status && !next.rating && !next.review && !next.progress
    const copy = { ...entries.value }
    if (empty) delete copy[id]
    else copy[id] = next
    entries.value = copy
  }

  function setStatus(id, status, now = new Date()) {
    if (status !== null && !isStatus(status)) return
    const current = entries.value[id] ?? blank()
    const patch = { status }
    if (status === 'reading') patch.startedAt = current.startedAt ?? now.toISOString()
    if (status === 'read') {
      patch.progress = 100
      patch.finishedAt = now.toISOString()
      patch.startedAt = current.startedAt ?? now.toISOString()
    }
    if (status !== 'read') patch.finishedAt = null
    if (status === null) patch.progress = 0
    update(id, patch, now)
  }

  /** Progression en pourcentage ; commencer un livre le passe « En cours », le finir le passe « Lu ». */
  function setProgress(id, percent, now = new Date()) {
    const progress = clamp(Math.round(percent), 0, 100)
    const current = entries.value[id] ?? blank()
    if (progress >= 100) return setStatus(id, 'read', now)
    const patch = { progress }
    if (progress > 0 && current.status !== 'read') {
      patch.status = 'reading'
      patch.startedAt = current.startedAt ?? now.toISOString()
    }
    update(id, patch, now)
  }

  function rate(id, rating, now = new Date()) {
    update(id, { rating: clamp(Math.round(rating), 0, 5) }, now)
  }

  function saveReview(id, text, now = new Date()) {
    const review = text.trim()
    update(id, { review, reviewedAt: review ? now.toISOString() : null }, now)
  }

  function setGoal(value) {
    goal.value = clamp(Math.round(Number(value) || 1), 1, 365)
  }

  const ids = computed(() => Object.keys(entries.value).map(Number))
  const idsByStatus = (status) => ids.value.filter((id) => entries.value[id].status === status)
  const counts = computed(() => Object.fromEntries(STATUSES.map(({ value }) => [value, idsByStatus(value).length])))
  const reviewedIds = computed(() => ids.value
    .filter((id) => entries.value[id].review || entries.value[id].rating)
    .sort((a, b) => String(entries.value[b].updatedAt).localeCompare(String(entries.value[a].updatedAt))))
  const averageRating = computed(() => {
    const ratings = ids.value.map((id) => entries.value[id].rating).filter(Boolean)
    return ratings.length ? ratings.reduce((sum, value) => sum + value, 0) / ratings.length : 0
  })

  function readInYear(year = new Date().getFullYear()) {
    return ids.value.filter((id) => {
      const finished = entries.value[id].finishedAt
      return entries.value[id].status === 'read' && finished && new Date(finished).getFullYear() === year
    }).length
  }

  /** Nombre de livres terminés pour chacun des `months` derniers mois (le mois courant en dernier). */
  function finishedByMonth(months = 6, now = new Date()) {
    const result = []
    for (let offset = months - 1; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
      result.push({
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
        fullLabel: date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
        count: 0,
      })
    }
    for (const id of ids.value) {
      const { status, finishedAt } = entries.value[id]
      if (status !== 'read' || !finishedAt) continue
      const date = new Date(finishedAt)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const bucket = result.find((month) => month.key === key)
      if (bucket) bucket.count += 1
    }
    return result
  }

  watch([entries, goal], () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ entries: entries.value, goal: goal.value }))
    } catch {
      // stockage indisponible : la bibliothèque reste utilisable pendant la visite
    }
  }, { deep: true })

  return {
    entries, goal, ids, counts, reviewedIds, averageRating,
    entry, setStatus, setProgress, rate, saveReview, setGoal, idsByStatus, readInYear, finishedByMonth,
  }
})
