<script setup>
import BaseCard from './BaseCard.vue'
import BaseIcon from './BaseIcon.vue'
import { callNumber } from '@/composables/useCatalogue'

defineProps({
  book: { type: Object, required: true },
  favorite: { type: Boolean, default: false },
  eager: { type: Boolean, default: false }, // première(s) couverture(s) : pas de chargement différé
  layout: { type: String, default: 'grid' }, // grid | list
})
const emit = defineEmits(['toggle-favorite'])
</script>

<template>
  <BaseCard :class="['book-card', 'book-card--' + layout]">
    <template #media>
      <div class="book-card__art">
        <img class="book-card__cover" :src="book.cover" width="200" height="300"
          :alt="'Couverture de ' + book.title" :loading="eager ? 'eager' : 'lazy'" />
      </div>
    </template>
    <div class="book-card__heading">
      <div class="book-card__titles">
        <h3 class="book-card__title">
          <RouterLink :to="{ name: 'book', params: { id: book.id } }">{{ book.title }}</RouterLink>
        </h3>
        <p class="book-card__author">{{ book.author }}</p>
      </div>
      <button class="book-card__fav" type="button" :aria-pressed="favorite"
        :aria-label="favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
        @click="emit('toggle-favorite', book.id)">
        <BaseIcon name="star" :size="18" :filled="favorite" />
      </button>
    </div>
    <p class="book-card__meta">{{ book.category }}, {{ book.year }}</p>
    <p class="book-card__summary">{{ book.summary }}</p>
    <div class="book-card__footer">
      <p class="book-card__status" :class="{ 'book-card__status--off': !book.available }">
        <span class="book-card__status-dot" aria-hidden="true"></span>
        {{ book.available ? 'Disponible' : 'Emprunté' }}
      </p>
      <span class="cote" :title="'Cote de rangement : ' + callNumber(book)">{{ callNumber(book) }}</span>
    </div>
    <slot name="actions" />
  </BaseCard>
</template>

<style scoped>
/* Cadre de proportion fixe : la couverture y est toujours entière (object-fit: contain), quelle que
   soit la largeur de l'écran ou les proportions de l'image. drop-shadow suit les pixels visibles. */
.book-card__art { position: relative; aspect-ratio: 4 / 5; max-height: 26rem; overflow: hidden;
  background: var(--color-tint); border-bottom: 1px solid var(--color-border); }
.book-card__cover { position: absolute; top: var(--space-6); left: var(--space-6);
  width: calc(100% - 2 * var(--space-6)); height: calc(100% - 2 * var(--space-6));
  object-fit: contain; object-position: center; filter: drop-shadow(0 6px 12px rgba(21, 32, 43, .22)); }
.book-card__heading { display: flex; justify-content: space-between; align-items: start; gap: var(--space-2); }
.book-card__titles { min-width: 0; }
.book-card__title { margin: 0 0 2px; font: 600 1.15rem/1.3 var(--font-book); letter-spacing: 0; }
.book-card__title a { color: var(--color-text); text-decoration: none; }
.book-card__title a:hover { color: var(--color-primary); text-decoration: underline; text-underline-offset: 3px; }
.book-card__author { margin: 0; color: var(--color-text); font-size: .92rem; }
.book-card__meta { margin: var(--space-1) 0 0; color: var(--color-muted); font-size: .85rem; }
.book-card__summary { margin: var(--space-3) 0 var(--space-4); color: var(--color-muted); font-size: .9rem; line-height: 1.5; }
.book-card__footer { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2);
  margin-top: auto; padding-top: var(--space-3); border-top: 1px solid var(--color-border); }
.book-card__status { display: inline-flex; align-items: center; gap: var(--space-2); margin: 0;
  color: var(--color-success); font-size: .85rem; font-weight: 600; }
.book-card__status-dot { width: .5rem; height: .5rem; border-radius: 50%; background: currentColor; }
.book-card__status--off { color: var(--color-muted); }
.book-card__fav { display: grid; width: 44px; height: 44px; flex: 0 0 auto; place-items: center; margin: -6px -6px 0 0;
  border: 1px solid transparent; border-radius: var(--radius); background: transparent;
  color: var(--color-muted); cursor: pointer; }
.book-card__fav:hover { border-color: var(--color-border); color: var(--color-primary); }
.book-card__fav[aria-pressed='true'] { color: var(--color-primary); }

/* Disposition « liste » : couverture à gauche, informations à droite */
.book-card.book-card--list { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); }
.book-card--list .book-card__art { height: 100%; min-height: 11rem; max-height: none; aspect-ratio: auto;
  border-bottom: 0; border-right: 1px solid var(--color-border); }
.book-card--list .book-card__cover { top: var(--space-3); left: var(--space-3);
  width: calc(100% - 2 * var(--space-3)); height: calc(100% - 2 * var(--space-3)); }
.book-card--list :deep(.base-card__body) { padding: var(--space-4); }
@media (min-width: 48rem) {
  .book-card.book-card--list { grid-template-columns: 10rem minmax(0, 1fr); }
}
</style>
