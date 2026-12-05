<script setup>
// Rayon de librairie : une rangée de couvertures qui défile horizontalement (doigt, molette, flèches).
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import BookCard from './BookCard.vue'
import BaseIcon from './BaseIcon.vue'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  books: { type: Array, required: true },
  favorites: { type: Array, default: () => [] },
  link: { type: [String, Object], default: null },
  linkLabel: { type: String, default: 'Voir tout' },
})
defineEmits(['toggle-favorite'])

const id = useId()
const track = ref(null)
const canPrev = ref(false)
const canNext = ref(false)

function update() {
  const el = track.value
  if (!el) return
  canPrev.value = el.scrollLeft > 4
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}
function scroll(direction) {
  const el = track.value
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' })
}
onMounted(() => { update(); window.addEventListener('resize', update) })
onBeforeUnmount(() => window.removeEventListener('resize', update))
watch(() => props.books.length, () => nextTick(update))
</script>

<template>
  <section class="shelf-row" :aria-labelledby="id">
    <div class="shelf-row__head">
      <div class="shelf-row__titles">
        <h2 :id="id">{{ title }}</h2>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <RouterLink v-if="link" :to="link" class="shelf-row__link">{{ linkLabel }}<BaseIcon name="chevron-right" :size="16" /></RouterLink>
      <div class="shelf-row__arrows">
        <button type="button" :disabled="!canPrev" :aria-label="'Faire défiler « ' + title + ' » vers la gauche'"
          @click="scroll(-1)"><BaseIcon name="arrow-left" :size="18" /></button>
        <button type="button" :disabled="!canNext" :aria-label="'Faire défiler « ' + title + ' » vers la droite'"
          @click="scroll(1)"><BaseIcon name="arrow-right" :size="18" /></button>
      </div>
    </div>
    <ul ref="track" class="shelf-row__track" @scroll.passive="update">
      <li v-for="book in books" :key="book.id">
        <BookCard :book="book" :favorite="favorites.includes(book.id)" @toggle-favorite="$emit('toggle-favorite', $event)" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.shelf-row { min-width: 0; }
.shelf-row__head { display: flex; align-items: end; gap: var(--space-4); margin-bottom: var(--space-4); }
.shelf-row__titles { min-width: 0; }
.shelf-row__head h2 { margin: 0; }
.shelf-row__titles p { margin: 2px 0 0; color: var(--color-muted); }
.shelf-row__link { display: inline-flex; align-items: center; gap: 2px; min-height: 44px; margin-left: auto;
  font-weight: 700; text-decoration: none; white-space: nowrap; }
.shelf-row__link:hover { text-decoration: underline; text-underline-offset: 4px; }
.shelf-row__arrows { display: none; gap: var(--space-2); align-self: end; padding-bottom: 2px; }
.shelf-row__arrows button { display: grid; width: 40px; height: 40px; place-items: center; border: 1px solid var(--color-border);
  border-radius: 50%; background: var(--color-surface); color: var(--color-text); cursor: pointer; }
.shelf-row__arrows button:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.shelf-row__arrows button:disabled { opacity: .35; cursor: default; }
.shelf-row__track { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(9.5rem, 42%); gap: var(--space-4);
  margin: 0 calc(-1 * var(--space-2)); padding: var(--space-2) var(--space-2) var(--space-4); overflow-x: auto;
  list-style: none; scroll-snap-type: x mandatory; scrollbar-width: thin; overscroll-behavior-x: contain; }
.shelf-row__track > li { scroll-snap-align: start; min-width: 0; }
@media (min-width: 40em) {
  .shelf-row__track { grid-auto-columns: minmax(10rem, 24%); gap: var(--space-6); }
}
@media (min-width: 64em) {
  .shelf-row__arrows { display: flex; }
  .shelf-row__link { margin-left: auto; }
  .shelf-row__track { grid-auto-columns: calc((100% - 5 * var(--space-6)) / 6); scrollbar-width: none; }
  .shelf-row__track::-webkit-scrollbar { display: none; }
}
</style>
