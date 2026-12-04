// Logique du catalogue : recherche, filtres et tri.
// Les fonctions sont pures (aucun accès au DOM ni au routeur) : elles se testent isolément
// et la vue CatalogueView se contente de les combiner.

const collator = new Intl.Collator('fr', { sensitivity: 'base', numeric: true })

/** Minuscule et sans accents : « Émile » et « emile » deviennent identiques. */
export function normalize(value = '') {
  return String(value).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

/** Nom de famille approché (dernier mot) : « Simone de Beauvoir » → « Beauvoir ». */
export function authorSortKey(author = '') {
  const parts = author.trim().split(/\s+/)
  return parts[parts.length - 1] || ''
}

const COTE_PREFIX = { Roman: 'R', Jeunesse: 'JR' }

/**
 * Cote de rangement, comme sur l'étiquette au dos du livre : indice Dewey pour les documentaires,
 * « R » (roman) ou « JR » (roman jeunesse) pour la fiction, puis les 3 premières lettres du nom de l'auteur.
 * « Émile Zola » → « R ZOL » ; « Simone de Beauvoir », Dewey 305.4 → « 305.4 BEA ».
 */
export function callNumber(book) {
  const author = normalize(authorSortKey(book.author)).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase()
  const prefix = book.dewey ?? COTE_PREFIX[book.category] ?? ''
  return [prefix, author].filter(Boolean).join(' ')
}

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Pertinence' },
  { value: 'title-asc', label: 'Titre (A → Z)' },
  { value: 'title-desc', label: 'Titre (Z → A)' },
  { value: 'author-asc', label: 'Auteur, par nom (A → Z)' },
  { value: 'year-desc', label: 'Parution : plus récentes' },
  { value: 'year-asc', label: 'Parution : plus anciennes' },
  { value: 'available-first', label: 'Disponibles en premier' },
]

export const AVAILABILITY_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: 'available', label: 'Disponibles' },
  { value: 'borrowed', label: 'Empruntés' },
]

export const PERIOD_OPTIONS = [
  { value: '', label: 'Toutes les époques', test: () => true },
  { value: 'before-1900', label: 'Avant 1900', test: (y) => y < 1900 },
  { value: '1900-1959', label: '1900 – 1959', test: (y) => y >= 1900 && y < 1960 },
  { value: '1960-1999', label: '1960 – 1999', test: (y) => y >= 1960 && y < 2000 },
  { value: 'since-2000', label: 'Depuis 2000', test: (y) => y >= 2000 },
]

const isKnown = (options, value) => options.some((option) => option.value === value)

/** Valeurs par défaut et lecture sûre des paramètres d'URL (toute valeur inconnue est ignorée). */
export function criteriaFromQuery(query = {}) {
  const text = (key) => (typeof query[key] === 'string' ? query[key] : '')
  const sort = text('tri')
  const availability = text('dispo')
  const period = text('epoque')
  const page = Number.parseInt(text('page'), 10)
  return {
    q: text('q'),
    category: text('category'),
    availability: isKnown(AVAILABILITY_OPTIONS, availability) ? availability : '',
    period: isKnown(PERIOD_OPTIONS, period) ? period : '',
    sort: isKnown(SORT_OPTIONS, sort) ? sort : 'relevance',
    view: text('vue') === 'liste' ? 'liste' : 'grille',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** Inverse de criteriaFromQuery : seules les valeurs différentes du défaut apparaissent dans l'URL. */
export function criteriaToQuery(criteria) {
  const query = {}
  if (criteria.q.trim()) query.q = criteria.q.trim()
  if (criteria.category) query.category = criteria.category
  if (criteria.availability) query.dispo = criteria.availability
  if (criteria.period) query.epoque = criteria.period
  if (criteria.sort !== 'relevance') query.tri = criteria.sort
  if (criteria.view !== 'grille') query.vue = criteria.view
  if (criteria.page > 1) query.page = String(criteria.page)
  return query
}

/** Score de pertinence : titre qui commence par la recherche > titre qui la contient > auteur. */
export function relevance(book, q) {
  const needle = normalize(q)
  if (!needle) return 0
  const title = normalize(book.title)
  const author = normalize(book.author)
  if (title.startsWith(needle)) return 3
  if (title.includes(needle)) return 2
  if (author.includes(needle)) return 1
  return 0
}

export function filterBooks(books, { q = '', category = '', availability = '', period = '' } = {}) {
  const needle = normalize(q)
  const periodTest = PERIOD_OPTIONS.find((option) => option.value === period)?.test ?? (() => true)
  return books.filter((book) =>
    (!category || book.category === category)
    && (!availability || (availability === 'available') === Boolean(book.available))
    && periodTest(book.year)
    && (!needle || normalize(`${book.title} ${book.author} ${callNumber(book)}`).includes(needle)))
}

const comparators = {
  'title-asc': (a, b) => collator.compare(a.title, b.title),
  'title-desc': (a, b) => collator.compare(b.title, a.title),
  'author-asc': (a, b) => collator.compare(authorSortKey(a.author), authorSortKey(b.author))
    || collator.compare(a.title, b.title),
  'year-desc': (a, b) => b.year - a.year || collator.compare(a.title, b.title),
  'year-asc': (a, b) => a.year - b.year || collator.compare(a.title, b.title),
  'available-first': (a, b) => Number(b.available) - Number(a.available) || collator.compare(a.title, b.title),
}

/** Renvoie une copie triée ; le tableau d'origine n'est jamais modifié. */
export function sortBooks(books, sort = 'relevance', q = '') {
  const list = [...books]
  if (sort === 'relevance') {
    // Sans recherche : ordre éditorial du catalogue (identifiant), sinon les meilleurs scores d'abord.
    return list.sort((a, b) => relevance(b, q) - relevance(a, q) || a.id - b.id)
  }
  return list.sort(comparators[sort] ?? (() => 0))
}

/** Nombre de livres par catégorie, en tenant compte des autres filtres (comptes « à facettes »). */
export function categoryCounts(books, criteria) {
  const base = filterBooks(books, { ...criteria, category: '' })
  const counts = new Map()
  for (const book of base) counts.set(book.category, (counts.get(book.category) ?? 0) + 1)
  return [...new Set(books.map((book) => book.category))]
    .sort(collator.compare)
    .map((name) => ({ name, count: counts.get(name) ?? 0 }))
}
