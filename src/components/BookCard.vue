<script setup>
import BaseCard from './BaseCard.vue'
import BaseIcon from './BaseIcon.vue'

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
        <BaseIcon name="star" :size="19" :filled="favorite" />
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
/* Cadre de proportion fixe : la couverture y est toujours entière (object-fit: contain), quelle que
   soit la largeur de l'écran ou les proportions de l'image. drop-shadow suit les pixels visibles. */
.book-card__art { position: relative; aspect-ratio: 4 / 5; max-height: 26rem; overflow: hidden;
  background: linear-gradient(145deg, var(--color-tint), var(--color-brand)); }
.book-card__cover { position: absolute; top: 2.75rem; left: var(--space-4);
  width: calc(100% - 2 * var(--space-4)); height: calc(100% - 2.75rem - var(--space-4));
  object-fit: contain; object-position: center; filter: drop-shadow(0 10px 18px rgba(0, 0, 0, .22));
  transition: transform .3s ease; }
.base-card:hover .book-card__cover { transform: translateY(-3px) scale(1.02); }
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

/* Disposition « liste » : couverture à gauche, informations à droite */
.book-card--list { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); }
.book-card--list .book-card__art { height: 100%; min-height: 11rem; max-height: none; aspect-ratio: auto; }
.book-card--list .book-card__cover { top: var(--space-3); left: var(--space-2);
  width: calc(100% - 2 * var(--space-2)); height: calc(100% - 2 * var(--space-3)); }
.book-card--list .book-card__genre { display: none; }
.book-card--list :deep(.base-card__body) { padding: var(--space-4); }
.book-card--list .book-card__summary { min-height: 0; }
@media (min-width: 48rem) {
  .book-card--list { grid-template-columns: 10rem minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .book-card__cover { transition: none; }
}
</style>
