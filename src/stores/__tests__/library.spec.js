import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { useLibraryStore } from '../library'

const day = (iso) => new Date(iso)

describe('library', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('range un livre sur une étagère et le retire', () => {
    const store = useLibraryStore()
    store.setStatus(3, 'to-read')
    expect(store.idsByStatus('to-read')).toEqual([3])
    store.setStatus(3, null)
    expect(store.entry(3)).toBeNull()
  })

  it('passe un livre « En cours » quand la lecture commence, puis « Lu » à 100 %', () => {
    const store = useLibraryStore()
    store.setProgress(2, 40, day('2026-11-02T10:00:00'))
    expect(store.entry(2)).toMatchObject({ status: 'reading', progress: 40, startedAt: expect.any(String) })
    store.setProgress(2, 100, day('2026-11-20T10:00:00'))
    expect(store.entry(2)).toMatchObject({ status: 'read', progress: 100 })
    expect(store.counts).toMatchObject({ reading: 0, read: 1 })
  })

  it('enregistre une note et un avis, et calcule la note moyenne', () => {
    const store = useLibraryStore()
    store.rate(1, 5)
    store.rate(2, 3)
    store.saveReview(1, '  Un classique bouleversant.  ')
    expect(store.entry(1)).toMatchObject({ rating: 5, review: 'Un classique bouleversant.' })
    expect(store.averageRating).toBe(4)
    expect(store.reviewedIds).toContain(1)
  })

  it('compte les livres terminés par mois et dans l’année', () => {
    const store = useLibraryStore()
    store.setStatus(1, 'read', day('2026-10-15T12:00:00'))
    store.setStatus(2, 'read', day('2026-12-01T12:00:00'))
    store.setStatus(3, 'read', day('2026-12-03T12:00:00'))
    const months = store.finishedByMonth(3, day('2026-12-04T12:00:00'))
    expect(months.map((month) => month.count)).toEqual([1, 0, 2])
    expect(store.readInYear(2026)).toBe(3)
  })

  it('persiste la bibliothèque et ignore un stockage corrompu', async () => {
    const store = useLibraryStore()
    store.setStatus(4, 'to-read')
    store.setGoal(20)
    await nextTick()
    expect(JSON.parse(localStorage.getItem('biblio:library'))).toMatchObject({ goal: 20, entries: { 4: { status: 'to-read' } } })

    localStorage.setItem('biblio:library', '{pas du json')
    setActivePinia(createPinia())
    expect(useLibraryStore().ids).toEqual([])
  })
})
