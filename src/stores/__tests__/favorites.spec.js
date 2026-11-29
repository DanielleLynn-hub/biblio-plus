import { beforeEach, describe, it, expect } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useFavoritesStore } from '../favorites'

describe('favorites', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('ajoute puis retire un favori', () => {
    const store = useFavoritesStore()
    store.toggle(1)
    expect(store.has(1)).toBe(true)
    store.toggle(1)
    expect(store.has(1)).toBe(false)
  })

  it('met a jour le compteur', () => {
    const store = useFavoritesStore()
    store.toggle(1)
    store.toggle(2)
    expect(store.count).toBe(2)
  })

  it('conserve les favoris dans localStorage', () => {
    const store = useFavoritesStore()
    store.toggle(3)
    expect(JSON.parse(localStorage.getItem('biblio:favorites'))).toEqual([3])
  })
})
