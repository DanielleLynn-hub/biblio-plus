<script setup>
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme'

const { isDark, isRose, toggle, togglePalette } = useTheme()
const paletteLabel = computed(() => isRose.value ? 'Forêt' : 'Rose')
const paletteDescription = computed(() => isRose.value
  ? 'Palette rose et lavande active. Activer la palette forêt.'
  : 'Palette forêt active. Activer la palette rose et lavande.')
</script>

<template>
  <div class="theme-controls">
    <button class="theme-toggle" type="button" :aria-label="isDark ? 'Thème clair' : 'Thème sombre'"
      :aria-pressed="isDark" @click="toggle">
      <span aria-hidden="true">{{ isDark ? '☀' : '☾' }}</span>
      <span class="theme-toggle__label">{{ isDark ? 'Thème clair' : 'Thème sombre' }}</span>
    </button>
    <button class="theme-toggle theme-toggle--palette" type="button"
      :aria-label="paletteDescription" :title="paletteLabel"
      :aria-pressed="isRose" @click="togglePalette">
      <span class="theme-toggle__swatch" :class="isRose ? 'theme-toggle__swatch--forest' : 'theme-toggle__swatch--rose'"
        aria-hidden="true"></span>
      <span class="theme-toggle__label">{{ paletteLabel }}</span>
    </button>
  </div>
</template>

<style scoped>
.theme-controls { display: flex; align-items: center; gap: var(--space-2); }
.theme-toggle { position: relative; display: inline-flex; min-width: 44px; min-height: 44px;
  align-items: center; justify-content: center; gap: var(--space-2); font: inherit; cursor: pointer;
  padding: var(--space-1) var(--space-4); border-radius: 999px; background: transparent;
  color: inherit; border: 1px solid currentColor; }
.theme-toggle:hover { background: rgba(255, 255, 255, 0.12); }
.theme-toggle__swatch { width: .9rem; height: .9rem; flex: 0 0 auto; border: 1px solid currentColor;
  border-radius: 50%; }
.theme-toggle__swatch--forest { background: linear-gradient(135deg, #315d4e 0 55%, #d28a4b 55%); }
.theme-toggle__swatch--rose { background: linear-gradient(135deg, #4a3b75 0 55%, #eb9392 55%); }
@media (max-width: 40rem) {
  .theme-toggle { padding-inline: var(--space-2); }
  .theme-toggle__label { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0, 0, 0, 0); white-space: nowrap; }
}
</style>
