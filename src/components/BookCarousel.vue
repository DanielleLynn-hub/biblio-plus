<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import BookCard from '@/components/BookCard.vue'

const props = defineProps({
  items: { type: Array, required: true },
  favorites: { type: Array, default: () => [] },
  interval: { type: Number, default: 5000 },
})
const emit = defineEmits(['toggle-favorite'])
const index = ref(0)
const current = computed(() => props.items[index.value])
const autoplayEnabled = ref(true)
const reducedMotion = ref(false)
const hovered = ref(false)
const focusWithin = ref(false)
const paused = computed(() => hovered.value || focusWithin.value || !autoplayEnabled.value)
const liveMode = computed(() => paused.value ? 'polite' : 'off')
let timer
let motionQuery

function next() {
  if (props.items.length) index.value = (index.value + 1) % props.items.length
}

function prev() {
  if (props.items.length) index.value = (index.value - 1 + props.items.length) % props.items.length
}

function updateTimer() {
  clearInterval(timer)
  if (!autoplayEnabled.value || reducedMotion.value || paused.value || props.items.length < 2) return
  timer = setInterval(next, props.interval)
}

function onMotionChange(event) {
  reducedMotion.value = event.matches
  if (event.matches) autoplayEnabled.value = false
  updateTimer()
}

function onFocusOut(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    focusWithin.value = false
    updateTimer()
  }
}

watch([autoplayEnabled, paused, reducedMotion, () => props.items.length, () => props.interval], updateTimer)
watch(() => props.items.length, (length) => {
  if (index.value >= length) index.value = 0
})

onMounted(() => {
  motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  if (motionQuery) {
    reducedMotion.value = motionQuery.matches
    autoplayEnabled.value = !motionQuery.matches
    motionQuery.addEventListener?.('change', onMotionChange)
  }
  updateTimer()
})

onBeforeUnmount(() => {
  clearInterval(timer)
  motionQuery?.removeEventListener?.('change', onMotionChange)
})
</script>

<template>
  <section
    class="carousel"
    aria-roledescription="carrousel"
    aria-label="Coups de cœur"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
    @mouseenter="hovered = true; updateTimer()"
    @mouseleave="hovered = false; updateTimer()"
    @focusin="focusWithin = true; updateTimer()"
    @focusout="onFocusOut"
  >
    <button type="button" class="carousel__button" aria-label="Livre précédent" @click="prev">‹</button>
    <Transition name="slide" mode="out-in">
      <BookCard
        v-if="current"
        :key="current.id"
        :book="current"
        :favorite="favorites.includes(current.id)"
        eager
        @toggle-favorite="emit('toggle-favorite', $event)"
      />
    </Transition>
    <button type="button" class="carousel__button" aria-label="Livre suivant" @click="next">›</button>
    <button
      type="button"
      class="carousel__toggle"
      :disabled="reducedMotion"
      :aria-label="autoplayEnabled ? 'Mettre en pause le défilement automatique' : 'Activer le défilement automatique'"
      @click="autoplayEnabled = !autoplayEnabled; updateTimer()"
    >
      {{ reducedMotion ? 'Défilement automatique désactivé (préférence de mouvement réduit)' :
        autoplayEnabled ? 'Mettre en pause' : 'Défilement automatique' }}
    </button>
    <p class="sr-only" :aria-live="liveMode" aria-atomic="true">
      Livre {{ index + 1 }} sur {{ items.length }}
    </p>
  </section>
</template>

<style scoped>
.carousel { display: grid; grid-template-columns: 44px minmax(0, 18rem) 44px; align-items: center;
  justify-content: center; gap: var(--space-2); }
.carousel__button { min-width: 44px; min-height: 44px; border: 1px solid var(--color-border);
  border-radius: 50%; background: var(--color-surface); color: var(--color-text); font-size: 1.5rem; cursor: pointer; }
.carousel__toggle { grid-column: 2; justify-self: center; min-height: 44px; border: 0;
  background: transparent; color: var(--color-primary); text-decoration: underline; cursor: pointer; }
.slide-enter-active, .slide-leave-active { transition: opacity .3s ease, transform .3s ease; }
.slide-enter-from { opacity: 0; transform: translateX(30px); }
.slide-leave-to { opacity: 0; transform: translateX(-30px); }
@media (max-width: 30em) {
  .carousel { grid-template-columns: 44px minmax(0, 1fr) 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .slide-enter-active, .slide-leave-active { transition: none; }
}
</style>
