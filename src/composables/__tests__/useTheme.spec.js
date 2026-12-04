import { beforeEach, describe, expect, it } from 'vitest'
import { useTheme } from '../useTheme'

const { theme, palette, isDark, isRose, toggle, togglePalette } = useTheme()

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    if (isDark.value) toggle()
    if (isRose.value) togglePalette()
  })

  it('switches to the original rose and lavender palette and persists the choice', () => {
    togglePalette()

    expect(palette.value).toBe('rose')
    expect(isRose.value).toBe(true)
    expect(document.documentElement.dataset.palette).toBe('rose')
    expect(localStorage.getItem('biblio-plus:palette')).toBe('rose')
  })

  it('keeps the selected palette when the light or dark mode changes', () => {
    togglePalette()
    toggle()

    expect(theme.value).toBe('dark')
    expect(isDark.value).toBe(true)
    expect(document.documentElement.dataset).toMatchObject({
      theme: 'dark',
      palette: 'rose',
    })
  })
})
