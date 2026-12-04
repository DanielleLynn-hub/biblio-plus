<script setup>
import BookCard from './BookCard.vue'
defineProps({
  books: { type: Array, required: true },
  favorites: { type: Array, default: () => [] },
  layout: { type: String, default: 'grid' }, // grid | list
})
defineEmits(['toggle-favorite'])
</script>

<template>
  <TransitionGroup tag="ul" name="book-list" :class="['book-list', 'book-list--' + layout]">
    <li v-for="(book, index) in books" :key="book.id">
      <BookCard :book="book" :favorite="favorites.includes(book.id)" :eager="index < 2" :layout="layout"
        @toggle-favorite="$emit('toggle-favorite', $event)" />
    </li>
  </TransitionGroup>
</template>

<style scoped>
.book-list { position: relative; list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-8) var(--space-4);
  grid-template-columns: repeat(2, minmax(0, 1fr)); }
.book-list-enter-active, .book-list-leave-active, .book-list-move {
  transition: opacity .2s ease, transform .2s ease;
}
.book-list-enter-from, .book-list-leave-to { opacity: 0; transform: scale(.96); }
.book-list-leave-active { position: absolute; }
@media (min-width: 40em) {
  .book-list { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-8) var(--space-6); }
}
@media (min-width: 64em) {
  .book-list { grid-template-columns: repeat(auto-fill, minmax(11.5rem, 1fr)); }
}
.book-list.book-list--list { grid-template-columns: 1fr; gap: var(--space-4); }
@media (min-width: 64em) {
  .book-list.book-list--list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--space-8); }
}
</style>
