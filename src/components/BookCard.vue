<script setup>
import BaseCard from './BaseCard.vue'
import BaseIcon from './BaseIcon.vue'
import { callNumber } from '@/composables/useCatalogue'
import { bookContent } from '@/data/bookContent'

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
        <span v-if="bookContent[book.id]" class="book-card__free">Lecture libre</span>
        <button class="book-card__fav" type="button" :aria-pressed="favorite"
          :aria-label="favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
          @click="emit('toggle-favorite', book.id)">
          <BaseIcon name="star" :size="18" :filled="favorite" />
        </button>
      </div>
    </template>
    <h3 class="book-card__title">
      <RouterLink :to="{ name: 'book', params: { id: book.id } }">{{ book.title }}</RouterLink>
    </h3>
    <p class="book-card__author">{{ book.author }}</p>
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
/* Carte façon appli de lecture : la couverture d'abord, le texte en dessous.
   Toute la carte est cliquable grâce au lien du titre étendu (::after). */
.book-card { position: relative; border: 0; border-radius: 0; background: transparent; overflow: visible; }
.book-card :deep(.base-card__body) { padding: var(--space-3) 2px 0; }
.book-card__art { position: relative; aspect-ratio: 2 / 3; overflow: hidden; border-radius: 10px;
  background: linear-gradient(160deg, var(--color-band), var(--color-tint));
  box-shadow: 0 1px 2px rgba(0, 0, 0, .12), 0 10px 24px -10px rgba(0, 0, 0, .35);
  transition: top .25s ease, box-shadow .25s ease; top: 0; }
/* `top` plutôt que `transform` : un transform créerait un contexte d'empilement
   qui ferait passer le bouton favori sous le lien étendu du titre. */
.book-card:hover .book-card__art { top: -4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .12), 0 20px 36px -14px rgba(0, 0, 0, .45); }
.book-card__cover { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.book-card__free { position: absolute; z-index: 2; left: 8px; bottom: 8px; padding: 3px 9px; border-radius: 999px;
  background: var(--color-hot); color: var(--color-hot-contrast); font-size: .7rem; font-weight: 800; letter-spacing: .02em;
  box-shadow: 0 4px 10px -4px rgba(0, 0, 0, .4); }
.book-card__fav { position: absolute; z-index: 2; top: 8px; right: 8px; display: grid; width: 38px; height: 38px;
  place-items: center; border: 0; border-radius: 50%; background: rgba(255, 255, 255, .92); color: #3b3b3b;
  box-shadow: 0 4px 12px -4px rgba(0, 0, 0, .35); cursor: pointer; backdrop-filter: blur(4px); }
.book-card__fav:hover, .book-card__fav[aria-pressed='true'] { color: #d97706; }
.book-card__title { margin: 0; font: 650 1.02rem/1.3 var(--font-book); letter-spacing: -0.005em; }
.book-card__title a { color: var(--color-text); text-decoration: none; }
.book-card__title a::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.book-card__title a:hover { color: var(--color-primary); }
.book-card__title a:focus-visible { outline: 0; }
.book-card__title a:focus-visible::after { outline: 3px solid var(--color-primary); outline-offset: 4px; border-radius: var(--radius); }
.book-card__author { margin: 2px 0 0; color: var(--color-muted); font-size: .88rem; }
.book-card__meta { display: none; margin: var(--space-1) 0 0; color: var(--color-muted); font-size: .85rem; }
.book-card__summary { display: none; }
.book-card__footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-2);
  margin-top: var(--space-2); }
.book-card__status { display: inline-flex; align-items: center; gap: 6px; margin: 0;
  color: var(--color-success); font-size: .8rem; font-weight: 700; }
.book-card__status-dot { width: .45rem; height: .45rem; border-radius: 50%; background: currentColor; }
.book-card__status--off { color: var(--color-muted); }

/* Disposition « liste » : couverture à gauche, résumé visible */
.book-card.book-card--list { display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); gap: var(--space-4);
  padding-bottom: var(--space-4); border-bottom: 1px solid var(--color-border); }
.book-card--list :deep(.base-card__body) { padding: var(--space-1) 0 0; }
.book-card--list .book-card__fav { width: 32px; height: 32px; top: 4px; right: 4px; }
.book-card--list .book-card__free { left: 4px; bottom: 4px; font-size: .62rem; padding: 2px 6px; }
.book-card--list .book-card__title { font-size: 1.15rem; }
.book-card--list .book-card__meta { display: block; }
.book-card--list .book-card__summary { display: block; margin: var(--space-2) 0 0; color: var(--color-muted); font-size: .9rem; line-height: 1.5; }
.book-card--list .book-card__footer { justify-content: flex-start; gap: var(--space-4); }
@media (min-width: 48rem) {
  .book-card.book-card--list { grid-template-columns: 8.5rem minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .book-card__art { transition: none; }
}
</style>
