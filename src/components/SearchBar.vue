<script setup>
const model = defineModel({ type: String, default: '' })
const emit = defineEmits(['search'])
</script>

<template>
  <form class="search" role="search" @submit.prevent="emit('search', model)">
    <label for="q" class="search__label">Rechercher un livre</label>
    <div class="search__row">
      <input id="q" v-model="model" class="search__input" type="search" autocomplete="off"
        placeholder="Titre, auteur ou cote" />
      <button class="search__submit" type="submit">Rechercher</button>
    </div>
  </form>
</template>

<style scoped>
.search__label { display: block; margin-bottom: var(--space-2); font-weight: 600; }
.search__row { display: flex; max-width: 40rem; }
.search__input { flex: 1 1 auto; min-width: 0; min-height: 52px; padding: 0 var(--space-4); font: inherit;
  border: 1px solid var(--color-border); border-right: 0; border-radius: var(--radius) 0 0 var(--radius);
  background: var(--color-surface); color: var(--color-text); }
.search__input:focus { border-color: var(--color-primary); }
.search__submit { flex: 0 0 auto; min-height: 52px; padding: 0 var(--space-6); border: 1px solid var(--color-primary);
  border-radius: 0 var(--radius) var(--radius) 0; background: var(--color-primary); color: var(--color-primary-contrast);
  font: inherit; font-weight: 600; cursor: pointer; }
.search__submit:hover { filter: brightness(1.1); }
@media (max-width: 26rem) {
  .search__submit { padding: 0 var(--space-4); }
}
</style>
