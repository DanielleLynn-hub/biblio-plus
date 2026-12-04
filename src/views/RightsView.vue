<script setup>
import { onMounted, ref } from 'vue'
import { useBooks } from '@/composables/useBooks'
import { getBookRights } from '@/data/bookContent'

const { books, loading, error, load } = useBooks()
const rights = ref([])

onMounted(async () => {
  await load()
  rights.value = books.value.map((book) => ({ book, ...getBookRights(book) }))
})
</script>

<template>
  <div class="page rights">
    <h1>Droits et sources</h1>
    <p>
      Les livres et les couvertures peuvent relever de droits différents. Nous n’affichons un extrait
      qu’avec une source identifiée ; un livre complet n’est proposé que via une source libre ou autorisée.
    </p>
    <p class="rights__warning">
      Le projet déclare disposer des autorisations pour les couvertures. Les sources, titulaires précis et
      mentions de crédit n’ont toutefois pas été fournis ; complétez ces informations selon les autorisations.
    </p>
    <p v-if="loading" role="status">Chargement du catalogue…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <ul v-else class="rights__list">
      <li v-for="item in rights" :key="item.book.id" class="rights__item">
        <img :src="item.book.cover" width="56" height="84" :alt="`Couverture de ${item.book.title}`" />
        <div>
          <h2>{{ item.book.title }}</h2>
          <p>{{ item.book.author }} · {{ item.book.year }}</p>
          <p><strong>Texte :</strong> {{ item.text }}</p>
          <p><strong>Couverture :</strong> {{ item.cover }}</p>
          <p v-if="item.content">
            <strong>Source de l’extrait :</strong>
            <a :href="item.content.sourceUrl" target="_blank" rel="noopener noreferrer">
              {{ item.content.sourceName }}
            </a>
          </p>
          <p v-else>
            <strong>Aperçu légal :</strong>
            <a v-for="source in item.readingSources" :key="source.name"
              :href="source.url" target="_blank" rel="noopener noreferrer">
              {{ source.name }}<span v-if="source !== item.readingSources[0]"> · </span>
            </a>
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.rights__warning { padding: var(--space-4); border-left: 4px solid var(--color-primary);
  background: var(--color-surface); }
.rights__list { display: grid; gap: var(--space-4); margin: var(--space-6) 0 0; padding: 0; list-style: none; }
.rights__item { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr); gap: var(--space-4);
  padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius); }
.rights__item img { width: 3.5rem; height: auto; object-fit: cover; }
.rights__item h2 { margin: 0; font-size: var(--fs-400); }
.rights__item p { margin: var(--space-1) 0; }
</style>
