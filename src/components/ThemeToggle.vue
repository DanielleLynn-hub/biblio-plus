<script setup>
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme'
import BaseIcon from './BaseIcon.vue'

const { isDark, isRose, toggle, togglePalette } = useTheme()
const paletteLabel = computed(() => isRose.value ? 'Classique' : 'Rose')
const paletteDescription = computed(() => isRose.value
  ? 'Palette rose et lavande active. Activer la palette classique.'
  : 'Palette classique active. Activer la palette rose et lavande.')
</script>

<template>
  <div class="theme-controls">
    <button class="theme-toggle" type="button" :aria-label="isDark ? 'Thème clair' : 'Thème sombre'" :title="isDark ? 'Thème clair' : 'Thème sombre'"
      :aria-pressed="isDark" @click="toggle">
      <BaseIcon :name="isDark ? 'sun' : 'moon'" :size="18" />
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
.theme-toggle { display: grid; width: 44px; height: 44px; place-items: center; padding: 0; cursor: pointer;
  border: 1px solid var(--color-border); border-radius: var(--radius); background: transparent; color: inherit;
  transition: background .15s ease, border-color .15s ease; }
.theme-toggle:hover { border-color: var(--color-primary); color: var(--color-primary); }
.theme-toggle__label { position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip: rect(0, 0, 0, 0); white-space: nowrap; }
.theme-toggle__swatch { width: 1.05rem; height: 1.05rem; border: 1px solid currentColor; border-radius: 50%; }
.theme-toggle__swatch--forest { background: linear-gradient(135deg, #1f4e79 0 55%, #b3261e 55%); }
.theme-toggle__swatch--rose { background: linear-gradient(135deg, #4a3b75 0 55%, #eb9392 55%); }
@media (prefers-reduced-motion: reduce) { .theme-toggle { transition: none; } }
</style>
