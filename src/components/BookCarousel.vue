<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import BaseIcon from './BaseIcon.vue'
import { callNumber } from '@/composables/useCatalogue'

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

function goTo(i) {
  index.value = i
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
      <article v-if="current" :key="current.id" class="carousel__story"
        aria-roledescription="diapositive" :aria-label="`${index + 1} sur ${items.length}`">
        <div class="carousel__visual">
          <img :src="current.cover" :alt="'Couverture de ' + current.title" width="200" height="300" />
        </div>
        <div class="carousel__copy">
          <h3>{{ current.title }}</h3>
          <p class="carousel__author">{{ current.author }}</p>
          <p class="carousel__meta">{{ current.category }}, {{ current.year }}
            <span class="cote">{{ callNumber(current) }}</span></p>
          <p class="carousel__summary">{{ current.summary }}</p>
          <div class="carousel__actions">
            <RouterLink class="carousel__discover" :to="{ name: 'book', params: { id: current.id } }">
              Voir la fiche
            </RouterLink>
            <button type="button" class="carousel__icon-button"
              :aria-pressed="favorites.includes(current.id)"
              :aria-label="favorites.includes(current.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'"
              @click="emit('toggle-favorite', current.id)">
              <BaseIcon name="star" :filled="favorites.includes(current.id)" />
            </button>
          </div>
        </div>
      </article>
    </Transition>

    <div class="carousel__controls">
      <button type="button" class="carousel__icon-button" aria-label="Livre précédent" @click="prev">
        <BaseIcon name="arrow-left" />
      </button>
      <ol class="carousel__dots">
        <li v-for="(item, i) in items" :key="item.id">
          <button type="button" :aria-label="`Afficher le livre ${i + 1} : ${item.title}`"
            :aria-current="i === index ? 'true' : undefined" @click="goTo(i)">
            <span></span>
          </button>
        </li>
      </ol>
      <button type="button" class="carousel__icon-button" aria-label="Livre suivant" @click="next">
        <BaseIcon name="arrow-right" />
      </button>
      <button type="button" class="carousel__icon-button carousel__autoplay"
        :disabled="reducedMotion"
        :aria-label="reducedMotion
          ? 'Défilement automatique désactivé (mouvement réduit)'
          : autoplayEnabled ? 'Mettre en pause le défilement automatique' : 'Activer le défilement automatique'"
        :title="reducedMotion ? 'Mouvement réduit' : autoplayEnabled ? 'Pause' : 'Lecture automatique'"
        @click="autoplayEnabled = !autoplayEnabled; updateTimer()">
        <BaseIcon :name="autoplayEnabled && !reducedMotion ? 'pause' : 'play'" :size="18" />
      </button>
    </div>

    <p class="sr-only" :aria-live="liveMode" aria-atomic="true">
      Livre {{ index + 1 }} sur {{ items.length }} : {{ current?.title }}
    </p>
  </section>
</template>

<style scoped>
.carousel { position: relative; overflow: hidden; padding: clamp(var(--space-4), 4vw, var(--space-8));
  border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); }
.carousel__story { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); align-items: center; }
.carousel__visual { display: grid; aspect-ratio: 4 / 3; max-height: 20rem; place-items: center; padding: var(--space-6);
  border-radius: var(--radius); background: var(--color-tint); }
.carousel__visual img { width: auto; height: 100%; max-height: 16rem; max-width: 100%; object-fit: contain;
  filter: drop-shadow(0 8px 16px rgba(21, 32, 43, .25)); }
.carousel__copy { min-width: 0; }
.carousel__copy h3 { margin: 0 0 var(--space-2); font: 600 clamp(1.6rem, 2.5vw, 2.4rem)/1.15 var(--font-book);
  letter-spacing: 0; }
.carousel__author { margin: 0; font-size: 1.05rem; font-weight: 600; }
.carousel__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin: var(--space-1) 0 0;
  color: var(--color-muted); }
.carousel__summary { max-width: 38rem; margin: var(--space-4) 0 0; color: var(--color-text); font-size: 1.05rem; line-height: 1.6; }
.carousel__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin-top: var(--space-6); }
.carousel__discover { display: inline-flex; min-height: 44px; align-items: center; padding: 0 var(--space-6);
  border-radius: var(--radius); background: var(--color-primary); color: var(--color-primary-contrast);
  font-weight: 600; text-decoration: none; }
.carousel__discover:hover { filter: brightness(1.1); }

.carousel__icon-button { display: grid; flex: 0 0 auto; width: 44px; height: 44px; place-items: center; padding: 0;
  border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface);
  color: var(--color-text); cursor: pointer; transition: border-color .15s ease, color .15s ease; }
.carousel__icon-button:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.carousel__icon-button[aria-pressed='true'] { border-color: var(--color-primary); color: var(--color-primary); }
.carousel__icon-button:disabled { cursor: not-allowed; opacity: .5; }

.carousel__controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin-top: var(--space-6);
  padding-top: var(--space-4); border-top: 1px solid var(--color-border); }
.carousel__dots { display: flex; flex: 1 1 auto; justify-content: center; gap: 2px; min-width: 0; margin: 0; padding: 0; list-style: none; }
.carousel__dots button { display: grid; width: 24px; height: 44px; place-items: center; padding: 0; border: 0;
  background: transparent; cursor: pointer; }
.carousel__dots span { width: 8px; height: 8px; border-radius: 999px; background: var(--color-muted); opacity: .4;
  transition: width .25s ease, opacity .25s ease, background .25s ease; }
.carousel__dots button:hover span { opacity: .8; }
.carousel__dots button[aria-current='true'] span { width: 20px; background: var(--color-primary); opacity: 1; }
.carousel__autoplay { margin-left: var(--space-2); }
/* Petits écrans : les indicateurs passent sur leur propre ligne, les boutons dessous */
@media (max-width: 30rem) {
  .carousel__dots { order: -1; flex-basis: 100%; }
  .carousel__autoplay { margin-left: auto; }
}

.fade-enter-active, .fade-leave-active { transition: opacity .2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
@media (min-width: 48rem) {
  .carousel__story { grid-template-columns: minmax(12rem, 17rem) minmax(0, 1fr); gap: clamp(var(--space-6), 4vw, 3.5rem); }
  .carousel__visual { aspect-ratio: 3 / 4; max-height: 22rem; }
  .carousel__visual img { max-height: 18rem; }
  .carousel__dots { justify-content: flex-start; padding-left: var(--space-2); }
}
@media (prefers-reduced-motion: reduce) {
  .fade-enter-active, .fade-leave-active, .carousel__dots span, .carousel__icon-button { transition: none; }
}
</style>
