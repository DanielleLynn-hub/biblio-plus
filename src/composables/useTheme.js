import { ref, computed } from 'vue'

const STORAGE_KEY = 'biblio-plus:theme'
const PALETTE_STORAGE_KEY = 'biblio-plus:palette'

export const PALETTES = [
  { value: 'forest', label: 'Forêt' },
  { value: 'classic', label: 'Classique' },
  { value: 'rose', label: 'Rose' },
]
const isPalette = (value) => PALETTES.some((palette) => palette.value === value)

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function initialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // stockage indisponible : on suit le système
  }
  return systemTheme()
}

function initialPalette() {
  try {
    const stored = localStorage.getItem(PALETTE_STORAGE_KEY)
    return isPalette(stored) ? stored : 'forest'
  } catch (error) {
    console.warn('Impossible de lire la préférence de palette :', error)
    return 'forest'
  }
}

// État partagé : le thème choisi par l'utilisateur prime sur celui du navigateur
const theme = ref(initialTheme())
const palette = ref(initialPalette())

function apply(value, selectedPalette) {
  document.documentElement.dataset.theme = value
  document.documentElement.dataset.palette = selectedPalette
}
apply(theme.value, palette.value)

export function useTheme() {
  const isDark = computed(() => theme.value === 'dark')
  const isRose = computed(() => palette.value === 'rose')

  function toggle() {
    theme.value = isDark.value ? 'light' : 'dark'
    apply(theme.value, palette.value)
    try {
      localStorage.setItem(STORAGE_KEY, theme.value)
    } catch (error) {
      console.warn('Impossible de mémoriser le thème :', error)
    }
  }

  /** Choisit une palette parmi PALETTES ; une valeur inconnue est ignorée. */
  function setPalette(value) {
    if (!isPalette(value)) return
    palette.value = value
    apply(theme.value, palette.value)
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, palette.value)
    } catch (error) {
      console.warn('Impossible de mémoriser la palette :', error)
    }
  }

  return { theme, isDark, palette, isRose, toggle, setPalette }
}
