import { beforeEach, describe, expect, it } from 'vitest'
import { useTheme, PALETTES } from '../useTheme'

const { theme, palette, isDark, toggle, setPalette } = useTheme()

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    if (isDark.value) toggle()
    setPalette('forest')
  })

  it('propose trois palettes, Forêt par défaut', () => {
    expect(PALETTES.map((item) => item.value)).toEqual(['forest', 'classic', 'rose'])
    expect(palette.value).toBe('forest')
  })

  it('applique et mémorise la palette choisie', () => {
    setPalette('rose')

    expect(palette.value).toBe('rose')
    expect(document.documentElement.dataset.palette).toBe('rose')
    expect(localStorage.getItem('biblio-plus:palette')).toBe('rose')
  })

  it('ignore une palette inconnue', () => {
    setPalette('n-importe-quoi')
    expect(palette.value).toBe('forest')
  })

  it('garde la palette quand le mode clair ou sombre change', () => {
    setPalette('classic')
    toggle()

    expect(theme.value).toBe('dark')
    expect(document.documentElement.dataset).toMatchObject({ theme: 'dark', palette: 'classic' })
  })
})
