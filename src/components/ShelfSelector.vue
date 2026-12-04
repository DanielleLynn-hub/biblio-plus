<script setup>
// Choix de l'étagère d'un livre : À lire, En cours, Lu. Un second clic retire le livre de l'étagère.
import { computed } from 'vue'
import { STATUSES, useLibraryStore } from '@/stores/library'

const props = defineProps({ bookId: { type: Number, required: true } })
const library = useLibraryStore()
const current = computed(() => library.entry(props.bookId)?.status ?? null)
const order = ['to-read', 'reading', 'read']
const options = order.map((value) => STATUSES.find((status) => status.value === value))

function choose(value) {
  library.setStatus(props.bookId, current.value === value ? null : value)
}
</script>

<template>
  <div class="shelf" role="group" aria-label="Ma bibliothèque">
    <button v-for="option in options" :key="option.value" type="button" class="shelf__option"
      :aria-pressed="current === option.value" @click="choose(option.value)">
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.shelf { display: inline-flex; padding: 3px; border: 1px solid var(--color-border); border-radius: var(--radius);
  background: var(--color-surface); }
.shelf__option { min-height: 38px; padding: 0 var(--space-4); border: 0; border-radius: calc(var(--radius) - 3px);
  background: transparent; color: var(--color-muted); font: inherit; font-weight: 600; cursor: pointer; }
.shelf__option:hover { color: var(--color-text); }
.shelf__option[aria-pressed='true'] { background: var(--color-primary); color: var(--color-primary-contrast); }
</style>
