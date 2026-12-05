<script setup>
import BaseIcon from './BaseIcon.vue'

const model = defineModel({ type: String, default: '' })
const emit = defineEmits(['search'])
defineProps({
  placeholder: { type: String, default: 'Titre, auteur ou cote' },
})
</script>

<template>
  <form class="search" role="search" @submit.prevent="emit('search', model)">
    <label for="q" class="search__label">Rechercher un livre</label>
    <div class="search__row">
      <BaseIcon class="search__icon" name="search" :size="20" />
      <input id="q" v-model="model" class="search__input" type="search" autocomplete="off" :placeholder="placeholder" />
      <button class="search__submit" type="submit">Rechercher</button>
    </div>
  </form>
</template>

<style scoped>
.search__label { display: block; margin-bottom: var(--space-2); font-weight: 600; }
.search__row { display: flex; max-width: 40rem; align-items: center; gap: var(--space-2); padding: 5px 5px 5px var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-surface);
  color: var(--color-muted); box-shadow: 0 10px 30px -18px rgba(0, 0, 0, .45); }
.search__row:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 25%, transparent); }
.search__input { flex: 1 1 auto; min-width: 0; min-height: 46px; padding: 0; border: 0; background: transparent;
  color: var(--color-text); font: inherit; outline: 0; }
.search__submit { flex: 0 0 auto; min-height: 46px; padding: 0 var(--space-6); border: 0; border-radius: var(--radius-pill);
  background: var(--color-hot); color: var(--color-hot-contrast); font: inherit; font-weight: 700; cursor: pointer; }
.search__submit:hover { filter: brightness(1.08); }
@media (max-width: 26rem) {
  .search__submit { padding: 0 var(--space-4); }
  .search__icon { display: none; }
}
</style>
