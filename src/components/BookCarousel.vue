<script setup>
import { computed, ref } from 'vue'
import BookCard from '@/components/BookCard.vue'

const props = defineProps({
  items: { type: Array, required: true },
  favorites: { type: Array, default: () => [] },
})
const emit = defineEmits(['toggle-favorite'])
const index = ref(0)
const current = computed(() => props.items[index.value])

function next() {
  if (props.items.length) index.value = (index.value + 1) % props.items.length
}

function prev() {
  if (props.items.length) index.value = (index.value - 1 + props.items.length) % props.items.length
}
</script>

<template>
  <section
    class="carousel"
    aria-roledescription="carrousel"
    aria-label="Coups de cœur"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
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
    <p class="sr-only" aria-live="polite">
      Livre {{ index + 1 }} sur {{ items.length }}
    </p>
  </section>
</template>

<style scoped>
.carousel { display: grid; grid-template-columns: 44px minmax(0, 18rem) 44px; align-items: center;
  justify-content: center; gap: var(--space-2); }
.carousel__button { min-width: 44px; min-height: 44px; border: 1px solid var(--color-border);
  border-radius: 50%; background: var(--color-surface); color: var(--color-text); font-size: 1.5rem; cursor: pointer; }
.slide-enter-active, .slide-leave-active { transition: opacity .3s ease, transform .3s ease; }
.slide-enter-from { opacity: 0; transform: translateX(30px); }
.slide-leave-to { opacity: 0; transform: translateX(-30px); }
@media (max-width: 30em) {
  .carousel { grid-template-columns: 44px minmax(0, 1fr) 44px; }
}
</style>
