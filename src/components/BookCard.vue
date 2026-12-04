<script setup>
import BaseCard from './BaseCard.vue'

defineProps({
  book: { type: Object, required: true },
  favorite: { type: Boolean, default: false },
  eager: { type: Boolean, default: false }, // première(s) couverture(s) : pas de chargement différé
})
const emit = defineEmits(['toggle-favorite'])
</script>

<template>
  <BaseCard>
    <template #media>
      <div class="book-card__art">
        <img class="book-card__cover" :src="book.cover" width="200" height="300"
          :alt="'Couverture de ' + book.title" :loading="eager ? 'eager' : 'lazy'" />
        <span class="book-card__genre">{{ book.category }}</span>
      </div>
    </template>
    <div class="book-card__heading">
      <div>
        <h3 class="book-card__title">
          <RouterLink :to="{ name: 'book', params: { id: book.id } }">{{ book.title }}</RouterLink>
        </h3>
        <p class="book-card__author">{{ book.author }}</p>
      </div>
      <button class="book-card__fav" type="button" :aria-pressed="favorite"
        :aria-label="favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
        @click="emit('toggle-favorite', book.id)">
        {{ favorite ? '★' : '☆' }}
      </button>
    </div>
    <p class="book-card__meta">Publié en {{ book.year }}</p>
    <p class="book-card__summary">{{ book.summary }}</p>
    <p class="book-card__status" :class="{ 'book-card__status--off': !book.available }">
      <span class="book-card__status-dot" aria-hidden="true"></span>
      {{ book.available ? 'Disponible' : 'Emprunté' }}
    </p>
    <slot name="actions" />
  </BaseCard>
</template>

<style scoped>
.book-card__art { position: relative; display: grid; height: clamp(17rem, 32vw, 21rem);
  place-items: center; overflow: hidden; background: linear-gradient(145deg, var(--color-tint), var(--color-brand)); }
.book-card__cover { display: block; width: auto; height: calc(100% - var(--space-4)); max-width: 82%;
  aspect-ratio: 2 / 3; object-fit: contain; object-position: center; border-radius: .25rem;
  box-shadow: var(--shadow-hover); }
.book-card__genre { position: absolute; top: var(--space-3); left: var(--space-3);
  padding: .3rem .65rem; border-radius: 999px; background: var(--color-surface);
  color: var(--color-text); font-size: .72rem; font-weight: 700; }
.book-card__heading { display: flex; justify-content: space-between; align-items: start; gap: var(--space-2); }
.book-card__title { margin: 0 0 var(--space-1); font: 700 1.2rem/1.25 var(--font-title); }
.book-card__title a { color: var(--color-text); text-decoration: none; }
.book-card__title a:hover { color: var(--color-primary); }
.book-card__author, .book-card__meta { margin: 0; color: var(--color-muted); }
.book-card__author { font-size: .9rem; }
.book-card__meta { margin-top: var(--space-3); font-size: .78rem; }
.book-card__summary { min-height: 3.2em; margin: var(--space-2) 0; font-size: .9rem;
  line-height: 1.5; color: var(--color-muted); }
.book-card__status { display: inline-flex; align-items: center; gap: var(--space-2);
  margin: var(--space-2) 0 0; color: var(--color-success); font-size: .82rem; font-weight: 700; }
.book-card__status-dot { width: .5rem; height: .5rem; border-radius: 50%; background: currentColor; }
.book-card__status--off { color: var(--color-muted); }
.book-card__fav { display: grid; width: 44px; height: 44px; flex: 0 0 auto; place-items: center;
  border: 1px solid var(--color-border); border-radius: 50%; background: var(--color-surface);
  color: var(--color-primary); font-size: 1.2rem; cursor: pointer; }
.book-card__fav:hover, .book-card__fav[aria-pressed='true'] { border-color: var(--color-primary);
  background: var(--color-primary); color: var(--color-primary-contrast); }
</style>
