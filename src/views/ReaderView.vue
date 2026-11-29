<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { bookContent, readingProgressKey } from '@/data/bookContent'
import BookPreview from '@/components/BookPreview.vue'

const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
const { books, loading, error, load } = useBooks()
const book = computed(() => books.value.find((item) => item.id === Number(props.id)))
const content = computed(() => bookContent[Number(props.id)])
const fontScale = ref(1)

function saveProgress() {
  try {
    localStorage.setItem(readingProgressKey, JSON.stringify({
      bookId: book.value.id,
      locator: content.value.locator,
      updatedAt: new Date().toISOString(),
    }))
  } catch (storageError) {
    console.error('Impossible d’enregistrer la progression de lecture :', storageError)
  }
}

onMounted(async () => {
  await load()
  if (!book.value) {
    router.replace({ name: 'not-found' })
    return
  }
  document.title = `Lecture : ${book.value.title} · Biblio+`
  if (content.value) saveProgress()
})
</script>

<template>
  <div class="page reader-page">
    <p v-if="loading" role="status">Chargement…</p>
    <div v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <button type="button" @click="load">Réessayer</button>
    </div>
    <article v-else-if="book" class="reader">
      <nav class="reader__breadcrumb" aria-label="Fil d’Ariane">
        <RouterLink to="/">Accueil</RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink :to="{ name: 'book', params: { id: book.id } }">{{ book.title }}</RouterLink>
        <span aria-hidden="true">/</span>
        <span>Lecture</span>
      </nav>

      <header class="reader__header">
        <p class="reader__eyebrow">
          {{ content?.edition || `${book.category} · édition à choisir` }}
        </p>
        <h1>{{ book.title }}</h1>
        <p>par {{ book.author }}</p>
        <p class="reader__locator">
          {{ content?.locator || 'Le passage et la pagination dépendent de l’édition consultée.' }}
        </p>
      </header>

      <BookPreview :book="book" />

      <div v-if="content" class="reader__toolbar" aria-label="Options de lecture">
        <button type="button" aria-label="Diminuer la taille du texte"
          :disabled="fontScale <= 0.9" @click="fontScale = Math.max(0.9, fontScale - 0.1)">
          A−
        </button>
        <span aria-live="polite">Taille du texte</span>
        <button type="button" aria-label="Augmenter la taille du texte"
          :disabled="fontScale >= 1.5" @click="fontScale = Math.min(1.5, fontScale + 0.1)">
          A+
        </button>
      </div>

      <section v-if="content" class="reader__text" aria-labelledby="reader-chapter"
        :style="{ '--reader-font-scale': fontScale }">
        <p class="reader__part">{{ content.locator.split('·')[0] }}</p>
        <h2 id="reader-chapter">{{ content.locator.split('·').slice(-2, -1)[0]?.trim() || 'Extrait' }}</h2>
        <p>{{ content.excerpt }}</p>
      </section>

      <section v-else class="reader__unavailable" aria-labelledby="reader-sources-title">
        <h2 id="reader-sources-title">Choisir une édition avec aperçu</h2>
        <p>
          Aucun extrait de ce titre n’est reproduit dans Biblio+ sans autorisation vérifiée.
          Consulte l’aperçu officiel : il montre le texte effectivement accessible et les numéros de page
          de l’édition sélectionnée. Les pages peuvent différer d’un exemplaire à l’autre.
        </p>
        <ul>
          <li v-for="source in sources" :key="source.name">
            <a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.name }}</a>
            — {{ source.description }}
          </li>
        </ul>
        <p class="reader__note">
          Résumé du catalogue : {{ book.summary }}
        </p>
      </section>

      <footer v-if="content" class="reader__source">
        <h2>Source et droits</h2>
        <p>{{ content.rights }}</p>
        <p>Transcription : <a :href="content.sourceUrl" target="_blank" rel="noopener noreferrer">
          {{ content.sourceName }}
        </a>. Consultez la source pour vérifier le passage et l’édition citée.</p>
        <a class="reader__full-text" :href="content.fullTextUrl" target="_blank" rel="noopener noreferrer">
          Lire le texte intégral sur Wikisource
        </a>
        <p class="reader__note">
          Biblio+ affiche ici un extrait de démonstration ; le texte intégral est consulté chez la source.
          La pagination peut varier selon l’édition imprimée.
        </p>
      </footer>
      <footer v-else class="reader__source">
        <h2>Droits de lecture</h2>
        <p>
          Le droit de consulter un exemplaire papier ne vaut pas autorisation de publier son texte ou ses scans.
          Biblio+ ne stocke donc pas le texte intégral de cette œuvre.
        </p>
      </footer>
    </article>
  </div>
</template>

<style scoped>
.reader { max-width: 52rem; margin-inline: auto; }
.reader__breadcrumb { display: flex; flex-wrap: wrap; gap: var(--space-2); color: var(--color-muted); }
.reader__header { margin: var(--space-8) 0; text-align: center; }
.reader__eyebrow, .reader__part { color: var(--color-muted); font-weight: 700; }
.reader__header h1 { margin-bottom: var(--space-2); }
.reader__locator { display: inline-block; padding: var(--space-2) var(--space-4);
  border-radius: var(--radius); background: var(--color-tint); }
.reader__toolbar { display: flex; justify-content: flex-end; align-items: center; gap: var(--space-2); }
.reader__toolbar button { min-width: 44px; min-height: 44px; border: 1px solid var(--color-border);
  border-radius: var(--radius); background: var(--color-surface); color: var(--color-text); cursor: pointer; }
.reader__text { max-width: 42rem; margin: var(--space-6) auto; padding: clamp(var(--space-4), 6vw, var(--space-8));
  background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius);
  box-shadow: var(--shadow); font-family: var(--font-title); font-size: calc(1.25rem * var(--reader-font-scale));
  line-height: 1.9; }
.reader__text h2 { font-size: 1.2em; text-align: center; }
.reader__part { text-align: center; font: 700 0.75em var(--font-base); text-transform: uppercase; }
.reader__source { margin-top: var(--space-8); padding-top: var(--space-4); border-top: 1px solid var(--color-border); }
.reader__full-text { display: inline-block; margin: var(--space-2) 0; font-weight: 700; }
.reader__note { color: var(--color-muted); font-size: 0.9rem; }
</style>
