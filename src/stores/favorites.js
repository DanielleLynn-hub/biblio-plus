import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const KEY = 'biblio:favorites'

function readFavorites() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref(readFavorites())
  const count = computed(() => ids.value.length)

  function has(id) {
    return ids.value.includes(id)
  }

  function toggle(id) {
    ids.value = has(id)
      ? ids.value.filter((favoriteId) => favoriteId !== id)
      : [...ids.value, id]
    persist()
  }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids.value))
    } catch {
      // The in-memory state remains usable when storage is unavailable.
    }
  }

  return { ids, count, has, toggle }
})
