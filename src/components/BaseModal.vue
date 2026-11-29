<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  open: Boolean,
  title: String,
})
const emit = defineEmits(['close'])
const dialog = ref(null)
let previouslyFocused = null

watch(() => props.open, async (isOpen) => {
  if (isOpen) {
    previouslyFocused = document.activeElement
    await nextTick()
    dialog.value?.focus()
  } else if (previouslyFocused?.isConnected) {
    previouslyFocused.focus()
    previouslyFocused = null
  }
}, { immediate: true })

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !dialog.value) return
  const focusable = [...dialog.value.querySelectorAll(
    'a[href]:not([aria-hidden="true"]), button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), select:not([disabled]):not([hidden]), textarea:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"]):not([hidden])',
  )]
  if (!focusable.length) {
    event.preventDefault()
    dialog.value.focus()
    return
  }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const activeIndex = focusable.indexOf(document.activeElement)
  if (event.shiftKey && activeIndex <= 0) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && activeIndex === -1) {
    event.preventDefault()
    first.focus()
  } else if (!event.shiftKey && activeIndex === focusable.length - 1) {
    event.preventDefault()
    first.focus()
  } else if (event.shiftKey && activeIndex === -1) {
    event.preventDefault()
    last.focus()
  }
}

onBeforeUnmount(() => {
  if (previouslyFocused?.isConnected) previouslyFocused.focus()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="modal" @click.self="emit('close')" @keydown="onKeydown">
        <div ref="dialog" class="modal__dialog" role="dialog" aria-modal="true"
          aria-labelledby="modal-title" tabindex="-1">
          <h2 id="modal-title">{{ title }}</h2>
          <slot />
          <button type="button" class="modal__close" @click="emit('close')">Fermer</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center;
  padding: var(--space-4); background: rgba(0, 0, 0, .5); }
.modal__dialog { width: min(90vw, 28rem); max-height: 90vh; overflow-y: auto;
  padding: var(--space-6); background: var(--color-surface); color: var(--color-text);
  border-radius: var(--radius); box-shadow: var(--shadow-hover); }
.modal__close { min-height: 44px; margin-top: var(--space-4); }
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
