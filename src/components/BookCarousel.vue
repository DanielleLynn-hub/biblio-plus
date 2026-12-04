<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  items: { type: Array, required: true },
  favorites: { type: Array, default: () => [] },
  interval: { type: Number, default: 5000 },
})
const emit = defineEmits(['toggle-favorite'])
const index = ref(0)
const current = computed(() => props.items[index.value])
const position = computed(() => `${String(index.value + 1).padStart(2, '0')} / ${String(props.items.length).padStart(2, '0')}`)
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
    <Transition name="fade" mode="out-in">
      <article v-if="current" :key="current.id" class="carousel__story">
        <div class="carousel__visual">
          <img :src="current.cover" :alt="'Couverture de ' + current.title" width="200" height="300" />
          <span class="carousel__ribbon">À découvrir</span>
        </div>
        <div class="carousel__copy">
          <p class="carousel__eyebrow">Une histoire à garder <span>{{ position }}</span></p>
          <h3>{{ current.title }}</h3>
          <p class="carousel__author">{{ current.author }} <span>·</span> {{ current.category }}</p>
          <p class="carousel__summary">{{ current.summary }}</p>
          <div class="carousel__actions">
            <RouterLink class="carousel__discover" :to="{ name: 'book', params: { id: current.id } }">
              Découvrir le livre <span aria-hidden="true">→</span>
            </RouterLink>
            <button type="button" class="carousel__favorite"
              :aria-pressed="favorites.includes(current.id)"
              :aria-label="favorites.includes(current.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'"
              @click="emit('toggle-favorite', current.id)">
              {{ favorites.includes(current.id) ? '★' : '☆' }}
            </button>
          </div>
          <div class="carousel__controls">
            <button type="button" aria-label="Livre précédent" @click="prev">←</button>
            <button type="button" aria-label="Livre suivant" @click="next">→</button>
            <span class="carousel__counter" aria-hidden="true">{{ position }}</span>
            <button type="button" class="carousel__autoplay"
              :disabled="reducedMotion"
              :aria-label="autoplayEnabled ? 'Mettre en pause le défilement automatique' : 'Activer le défilement automatique'"
              @click="autoplayEnabled = !autoplayEnabled; updateTimer()">
              {{ reducedMotion ? 'Mouvement réduit' : autoplayEnabled ? 'Pause' : 'Lecture auto' }}
            </button>
          </div>
        </div>
      </article>
    </Transition>
    <p class="sr-only" :aria-live="liveMode" aria-atomic="true">
      Livre {{ index + 1 }} sur {{ items.length }}
    </p>
  </section>
</template>

<style scoped>
.carousel { overflow: hidden; border-radius: 1.35rem; background: var(--color-ink);
  color: var(--color-on-ink); box-shadow: var(--shadow-hover); }
.carousel__story { display: grid; grid-template-columns: minmax(14rem, .72fr) minmax(0, 1.28fr);
  align-items: center; gap: clamp(var(--space-6), 7vw, 5rem); padding: clamp(var(--space-4), 6vw, 3.5rem); }
.carousel__visual { position: relative; display: grid; min-height: 22rem; place-items: center;
  overflow: hidden; border-radius: 1rem; background: radial-gradient(ellipse at 50% 40%, var(--color-ink-soft), var(--color-ink)); }
.carousel__visual img { width: auto; height: 19rem; max-width: 82%; object-fit: contain;
  border-radius: .3rem; box-shadow: 0 22px 48px rgba(0, 0, 0, .35); }
.carousel__ribbon { position: absolute; top: var(--space-4); left: var(--space-4);
  padding: .35rem .7rem; border-radius: 999px; background: var(--color-accent);
  color: var(--color-ink); font-size: .75rem; font-weight: 800; text-transform: uppercase; }
.carousel__copy { min-width: 0; }
.carousel__eyebrow { display: flex; justify-content: space-between; gap: var(--space-3);
  color: var(--color-accent); font-size: .75rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.carousel__copy h3 { max-width: 16ch; margin: var(--space-4) 0; color: var(--color-on-ink);
  font-size: clamp(2rem, 3vw, 3.3rem); }
.carousel__author { color: var(--color-lavender); font-weight: 700; }
.carousel__summary { max-width: 38rem; color: var(--color-on-ink); opacity: .8; font-size: 1.05rem; }
.carousel__actions, .carousel__controls { display: flex; align-items: center; gap: var(--space-3); }
.carousel__actions { margin-top: var(--space-6); }
.carousel__discover { display: inline-flex; min-height: 46px; align-items: center; gap: var(--space-3);
  padding: var(--space-2) var(--space-4); border-radius: 999px; background: var(--color-accent);
  color: var(--color-ink); font-weight: 800; text-decoration: none; }
.carousel__discover:hover { filter: brightness(1.08); }
.carousel__favorite, .carousel__controls button { display: grid; width: 44px; height: 44px; place-items: center;
  border: 1px solid rgba(255,255,255,.35); border-radius: 50%; background: transparent;
  color: var(--color-on-ink); font-size: 1.2rem; cursor: pointer; }
.carousel__favorite[aria-pressed='true'] { border-color: var(--color-accent); color: var(--color-accent); }
.carousel__controls { margin-top: var(--space-8); }
.carousel__counter { margin-left: var(--space-2); color: var(--color-lavender); font-size: .8rem; font-variant-numeric: tabular-nums; }
.carousel__autoplay { min-height: 40px; margin-left: auto; padding: var(--space-2) var(--space-3);
  border: 1px solid rgba(255,255,255,.2); border-radius: 999px; background: transparent;
  color: var(--color-on-ink); font-size: .8rem; cursor: pointer; }
.carousel__autoplay:disabled { cursor: not-allowed; opacity: .65; }
.fade-enter-active, .fade-leave-active { transition: opacity .22s ease, transform .22s ease; }
.fade-enter-from { opacity: 0; transform: translateY(10px); }
.fade-leave-to { opacity: 0; transform: translateY(-10px); }
@media (prefers-reduced-motion: reduce) {
  .fade-enter-active, .fade-leave-active { transition: none; }
}
@media (max-width: 42rem) {
  .carousel__story { grid-template-columns: 1fr; gap: var(--space-4); }
  .carousel__visual { min-height: 16rem; }
  .carousel__visual img { height: 14.5rem; }
  .carousel__copy h3 { margin: var(--space-2) 0; }
  .carousel__controls { display: grid; grid-template-columns: 44px 44px minmax(0, 1fr);
    gap: var(--space-2); margin-top: var(--space-4); }
  .carousel__counter { margin-left: 0; }
  .carousel__autoplay { grid-column: 1 / -1; width: 100%; min-height: 44px; margin-left: 0; }
}
</style>
