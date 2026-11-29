import { computed } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'

export function useFavorites() {
  const store = useFavoritesStore()
  return {
    favorites: computed({
      get: () => store.ids,
      set: (value) => { store.ids = value },
    }),
    count: computed(() => store.count),
    toggle: store.toggle,
  }
}
