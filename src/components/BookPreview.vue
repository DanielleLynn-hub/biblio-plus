<script setup>
import { computed, ref } from 'vue'
import { useBookPreview } from '@/composables/useBookPreview'
import { getReadingSources } from '@/data/bookContent'

const props = defineProps({
  book: { type: Object, required: true },
})
const viewerElement = ref(null)
const sources = computed(() => getReadingSources(props.book))
const { editions, selectedIsbn, selectedEdition, status, error } =
  useBookPreview(computed(() => props.book), viewerElement)
</script>

<template>
  <section class="book-preview" aria-labelledby="book-preview-title">
    <h2 id="book-preview-title">Aperçu légal dans Biblio+</h2>
    <p v-if="status === 'searching'" role="status">
      Recherche des éditions et ISBN dans Open Library…
    </p>
    <label v-if="editions.length" class="book-preview__edition" for="book-preview-edition">
      Choisir l’édition
      <select id="book-preview-edition" v-model="selectedIsbn">
        <option v-for="edition in editions" :key="edition.isbn" :value="edition.isbn">
          {{ edition.title }}<template v-if="edition.publisher"> — {{ edition.publisher }}</template>
          <template v-if="edition.publishDate">, {{ edition.publishDate }}</template>
          <template v-if="edition.pageCount"> · {{ edition.pageCount }} pages</template>
          · {{ edition.languageLabel }}
        </option>
      </select>
    </label>
    <p v-if="status === 'loading-viewer'" role="status">
      Chargement de l’aperçu autorisé de cette édition…
    </p>
    <div
      v-show="editions.length && ['loading-viewer', 'available'].includes(status)"
      ref="viewerElement"
      class="book-preview__viewer"
      role="region"
      aria-label="Visionneuse officielle Google Livres"
    ></div>
    <p v-if="status === 'available'" role="status">Aperçu autorisé disponible dans la visionneuse.</p>
    <p v-if="selectedEdition" class="book-preview__edition-note">
      Édition sélectionnée : {{ selectedEdition.title }}
      <span v-if="selectedEdition.publisher">&nbsp;— {{ selectedEdition.publisher }}</span>
      <span v-if="selectedEdition.publishDate">&nbsp;— {{ selectedEdition.publishDate }}</span>
      <span v-if="selectedEdition.pageCount">&nbsp;— {{ selectedEdition.pageCount }} pages</span>
      <br />
      ISBN : {{ selectedEdition.isbn }}.
    </p>
    <div v-if="selectedEdition" class="book-preview__edition-links">
      <a :href="selectedEdition.url" target="_blank" rel="noopener noreferrer">
        Vérifier la notice Open Library
      </a>
      <a
        :href="`https://books.google.com/books?vid=ISBN:${selectedEdition.isbn}`"
        target="_blank"
        rel="noopener noreferrer"
      >
        Ouvrir cette édition dans Google Livres
      </a>
    </div>
    <p v-if="status === 'unavailable'" role="status">
      Aucun aperçu intégrable n’a été trouvé pour cette sélection, ou l’accès varie selon le pays.
      Essaie une autre édition ou consulte les catalogues officiels ci-dessous.
    </p>
    <p v-if="status === 'error'" role="alert">
      {{ error }} Les liens de recherche restent disponibles.
    </p>
    <p class="book-preview__note">
      Les pages visibles dépendent de l’aperçu autorisé par Google Livres. Open Library fournit les notices ;
      Google Livres fournit la visionneuse. Biblio+ ne copie ni ne stocke ces pages.
    </p>
    <ul class="book-preview__sources">
      <li v-for="source in sources" :key="source.name">
        <a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.name }}</a>
        — {{ source.description }}
      </li>
    </ul>
  </section>
</template>

<style scoped>
.book-preview { margin: var(--space-6) 0; padding: var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); }
.book-preview__edition { display: grid; max-width: 46rem; gap: var(--space-2); margin: var(--space-4) 0;
  font-weight: 700; }
.book-preview__edition select { width: 100%; padding: var(--space-2); font: inherit; }
.book-preview__viewer { width: 100%; height: min(72vh, 58rem); min-height: 28rem; margin-block: var(--space-4); }
.book-preview__edition-note { color: var(--color-muted); }
.book-preview__edition-links { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.book-preview__note { color: var(--color-muted); font-size: .9rem; }
.book-preview__sources { padding-left: var(--space-6); }
.book-preview__sources li { margin-block: var(--space-2); }
.book-preview :focus-visible { outline: 3px solid var(--color-primary); outline-offset: 2px; }
</style>
