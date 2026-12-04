<script setup>
// Partage d'un livre : feuille de partage native (téléphone) si disponible, sinon copie du lien.
import { onBeforeUnmount, ref } from 'vue'
import BaseIcon from './BaseIcon.vue'

const props = defineProps({
  title: { type: String, required: true },
  text: { type: String, default: '' },
  url: { type: String, default: '' },
})
const message = ref('')
let timer

function announce(text) {
  message.value = text
  clearTimeout(timer)
  timer = setTimeout(() => { message.value = '' }, 3000)
}

async function share() {
  const url = props.url || window.location.href
  if (navigator.share) {
    try {
      await navigator.share({ title: props.title, text: props.text, url })
      return
    } catch (error) {
      if (error?.name === 'AbortError') return // partage annulé par l'utilisateur
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    announce('Lien copié dans le presse-papiers')
  } catch {
    announce('Copie impossible : ' + url)
  }
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span class="share">
    <button type="button" class="share__button" @click="share">
      <BaseIcon name="share" :size="18" /> Partager
    </button>
    <span class="share__message" role="status">{{ message }}</span>
  </span>
</template>

<style scoped>
.share { position: relative; display: inline-flex; }
.share__button { display: inline-flex; min-height: 44px; align-items: center; gap: var(--space-2); padding: 0 var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface);
  color: var(--color-text); font: inherit; font-weight: 600; cursor: pointer; }
.share__button:hover { border-color: var(--color-primary); color: var(--color-primary); }
.share__message:not(:empty) { position: absolute; top: calc(100% + 6px); left: 0; z-index: 5; padding: var(--space-1) var(--space-3);
  border-radius: var(--radius); background: var(--color-ink); color: var(--color-on-ink); font-size: .85rem; white-space: nowrap; }
</style>
