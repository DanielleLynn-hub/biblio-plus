<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useTheme, PALETTES } from '@/composables/useTheme'
import BaseIcon from './BaseIcon.vue'

const { isDark, palette, toggle, setPalette } = useTheme()
const menuOpen = ref(false)
const root = ref(null)

function choose(value) {
  setPalette(value)
  menuOpen.value = false
}
function onDocumentClick(event) {
  if (!root.value?.contains(event.target)) menuOpen.value = false
}
watch(menuOpen, (open) => {
  if (open) document.addEventListener('click', onDocumentClick)
  else document.removeEventListener('click', onDocumentClick)
})
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="root" class="theme-controls" @keydown.esc="menuOpen = false">
    <button class="theme-toggle" type="button" :aria-label="isDark ? 'Thème clair' : 'Thème sombre'"
      :title="isDark ? 'Thème clair' : 'Thème sombre'" :aria-pressed="isDark" @click="toggle">
      <BaseIcon :name="isDark ? 'sun' : 'moon'" :size="18" />
    </button>
    <div class="palette">
      <button class="theme-toggle" type="button" aria-haspopup="true" aria-controls="palette-menu"
        :aria-expanded="menuOpen" aria-label="Choisir la palette de couleurs" title="Palette de couleurs"
        @click="menuOpen = !menuOpen">
        <span class="swatch" :class="'swatch--' + palette" aria-hidden="true"></span>
      </button>
      <Transition name="fade">
        <ul v-if="menuOpen" id="palette-menu" class="palette__menu" aria-label="Palettes de couleurs">
          <li v-for="item in PALETTES" :key="item.value">
            <button type="button" :aria-pressed="palette === item.value" @click="choose(item.value)">
              <span class="swatch" :class="'swatch--' + item.value" aria-hidden="true"></span>
              {{ item.label }}
            </button>
          </li>
        </ul>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.theme-controls { display: flex; align-items: center; gap: var(--space-2); }
.theme-toggle { display: grid; width: 44px; height: 44px; place-items: center; padding: 0; cursor: pointer;
  border: 1px solid var(--color-border); border-radius: var(--radius); background: transparent; color: inherit; }
.theme-toggle:hover { border-color: var(--color-primary); color: var(--color-primary); }
.palette { position: relative; }
.palette__menu { position: absolute; z-index: 50; top: calc(100% + 6px); right: 0; min-width: 11rem; margin: 0;
  padding: var(--space-1); list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius);
  background: var(--color-surface); color: var(--color-text); box-shadow: var(--shadow-hover); }
.palette__menu button { display: flex; width: 100%; min-height: 40px; align-items: center; gap: var(--space-3);
  padding: 0 var(--space-3); border: 0; border-radius: calc(var(--radius) - 4px); background: transparent;
  color: inherit; font: inherit; text-align: left; cursor: pointer; }
.palette__menu button:hover { background: var(--color-tint); }
.palette__menu button[aria-pressed='true'] { font-weight: 650; color: var(--color-primary); }
.swatch { display: inline-block; width: 1.05rem; height: 1.05rem; flex: 0 0 auto; border: 1px solid rgba(0, 0, 0, .15);
  border-radius: 50%; }
.swatch--forest { background: linear-gradient(135deg, #315d4e 0 55%, #d28a4b 55%); }
.swatch--classic { background: linear-gradient(135deg, #1f4e79 0 55%, #b3261e 55%); }
.swatch--rose { background: linear-gradient(135deg, #4a3b75 0 55%, #eb9392 55%); }
.fade-enter-active, .fade-leave-active { transition: opacity .15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
