<script setup>
// Menu déroulant « Services » (motif « disclosure » : un bouton qui montre ou cache une liste de liens).
// Ouverture au clic ou au survol (souris), fermeture par Échap, clic extérieur, sortie du focus ou navigation.
import { onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { SERVICES } from '@/navigation'
import BaseIcon from './BaseIcon.vue'

const open = ref(false)
const root = ref(null)
const trigger = ref(null)
const route = useRoute()
let openedByHover = false
let leaveTimer

function show(byHover = false) {
  clearTimeout(leaveTimer)
  if (!open.value) openedByHover = byHover
  open.value = true
}
function hide() {
  open.value = false
  openedByHover = false
}
// Un clic juste après une ouverture au survol « épingle » le menu au lieu de le refermer.
function onClick() {
  if (open.value && openedByHover) openedByHover = false
  else if (open.value) hide()
  else show()
}
function onMouseEnter(event) {
  if (event.pointerType === 'touch' || !window.matchMedia('(hover: hover)').matches) return
  show(true)
}
function onMouseLeave() {
  if (!openedByHover) return
  leaveTimer = setTimeout(hide, 180)
}
function onEscape() {
  if (!open.value) return
  hide()
  trigger.value?.focus()
}
function onFocusOut(event) {
  if (!root.value?.contains(event.relatedTarget)) hide()
}
function onDocumentPointer(event) {
  if (!root.value?.contains(event.target)) hide()
}

watch(open, (value) => {
  if (value) document.addEventListener('pointerdown', onDocumentPointer)
  else document.removeEventListener('pointerdown', onDocumentPointer)
})
watch(() => route.fullPath, hide)
onBeforeUnmount(() => {
  clearTimeout(leaveTimer)
  document.removeEventListener('pointerdown', onDocumentPointer)
})

const isCurrent = (path) => route.path === path
</script>

<template>
  <li ref="root" class="services" @pointerenter="onMouseEnter" @pointerleave="onMouseLeave"
    @keydown.esc="onEscape" @focusout="onFocusOut">
    <button ref="trigger" class="services__trigger" :class="{ 'is-active': isCurrent('/contact') || isCurrent('/droits-et-sources') }"
      type="button" aria-controls="services-menu" :aria-expanded="open" @click="onClick">
      Services
      <BaseIcon class="services__chevron" name="chevron-down" :size="16" />
    </button>
    <Transition name="drop">
      <div v-show="open" id="services-menu" class="services__panel">
        <ul class="services__list">
          <li v-for="item in SERVICES" :key="item.label">
            <RouterLink :to="item.to" class="services__item" @click="hide">
              <span class="services__icon"><BaseIcon :name="item.icon" :size="20" /></span>
              <span>
                <span class="services__label">{{ item.label }}</span>
                <span class="services__text">{{ item.text }}</span>
              </span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </Transition>
  </li>
</template>

<style scoped>
.services { position: relative; list-style: none; }
.services__trigger { display: inline-flex; height: var(--header-h); align-items: center; gap: 6px; padding: 0 var(--space-3);
  border: 0; background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer; }
.services__trigger:hover, .services__trigger[aria-expanded='true'] { color: var(--color-hot); }
.services__trigger.is-active { font-weight: 750; box-shadow: inset 0 -3px 0 var(--color-hot); }
.services__chevron { transition: transform .2s ease; }
.services__trigger[aria-expanded='true'] .services__chevron { transform: rotate(180deg); }

.services__panel { position: absolute; z-index: 60; top: calc(100% - 6px); right: -1rem; width: min(26rem, 90vw);
  padding: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-lg);
  background: var(--color-surface); color: var(--color-text); box-shadow: 0 24px 48px -12px rgba(0, 0, 0, .28); }
.services__list { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.services__item { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-3); align-items: center;
  padding: var(--space-3); border-radius: var(--radius); color: inherit; text-decoration: none; }
.services__item:hover, .services__item:focus-visible { background: var(--color-tint); }
.services__item:focus-visible { outline-offset: -3px; }
.services__icon { display: grid; width: 42px; height: 42px; place-items: center; border-radius: 12px;
  background: var(--color-hot-bg); color: var(--color-hot); }
.services__label { display: block; font-weight: 700; }
.services__text { display: block; color: var(--color-muted); font-size: .86rem; line-height: 1.4; }

.drop-enter-active, .drop-leave-active { transition: opacity .18s ease, transform .18s ease; }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
