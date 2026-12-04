# Guide de la plateforme Biblio+

Support de référence · Vue 3 · Vite · Pinia · Vue Router · Vitest · Playwright

| Version | Site en production | Dépôt |
| --- | --- | --- |
| Décembre 2026 | https://biblio-plus-one.vercel.app | https://github.com/DanielleLynn-hub/biblio-plus |

Ce guide décrit **toute la plateforme** : son architecture, chacune de ses fonctionnalités, le code qui les
réalise, la façon de les tester et de les mettre en production. Chaque chapitre suit la même
construction que les supports de cours : **objectifs**, **notions clés** illustrées par le code réel du
projet, puis des **étapes guidées** avec le **résultat attendu** qui permet de vérifier que l’on peut
passer à la suite.

## Sommaire

| N° | Chapitre | Contenu |
| --- | --- | --- |
| 1 | Présentation | Objectifs, fonctionnalités, technologies |
| 2 | Structure du projet | Arborescence commentée et rôle de chaque dossier |
| 3 | Mise en place | Installation, commandes, scripts npm |
| 4 | Architecture applicative | Point d’entrée, gabarit, routeur, chargement différé |
| 5 | Design system | Jetons CSS, thèmes, palettes, typographie |
| 6 | Composants | Catalogue des composants, cartes, modale, carrousel, menu |
| 7 | Données et état partagé | Fichier de données, composables, stores Pinia |
| 8 | Catalogue : recherche, filtres et tri | Logique pure, tri professionnel, URL partageable |
| 9 | Fiches, lecteur et droits d’auteur | Fiche livre, lecture Wikisource, transparence |
| 10 | Services externes | Open Library, Google Livres, annulation des requêtes |
| 11 | Responsive et images | Mobile-first, points de rupture, couvertures |
| 12 | Accessibilité | Clavier, focus, lecteurs d’écran, mouvement réduit |
| 13 | Performance et PWA | Chargement, Core Web Vitals, service worker |
| 14 | Tests | Vitest, Vue Test Utils, Playwright |
| 15 | Intégration et déploiement | GitHub Actions, Vercel, Netlify |
| 16 | Procédures courantes | Ajouter un livre, une page, une option de tri |
| 17 | Dépannage | Erreurs fréquentes et solutions |
| 18 | Critères de validation | Liste de contrôle avant livraison |

---

## 1. Présentation

### Objectifs

À l’issue de la lecture de ce chapitre, on est capable de :

- Décrire le rôle de Biblio+ et ses fonctionnalités principales.
- Citer les technologies utilisées et la raison de chaque choix.

### Ce que fait la plateforme

Biblio+ est l’application web d’une bibliothèque municipale. Elle permet de **découvrir** un catalogue,
de **rechercher et filtrer** les ouvrages, de **garder des favoris**, de **lire légalement** des œuvres
du domaine public et de consulter les **aperçus autorisés** des œuvres protégées.

| Fonctionnalité | Où la trouver | Détail |
| --- | --- | --- |
| Accueil | `/` | Recherche et raccourcis de rayons, reprise de la lecture en cours, à la une, rayon des nouveautés, lectures gratuites, un rayon par catégorie, rendez-vous et infos pratiques |
| Catalogue | `/catalogue` | Recherche sans accents, 7 tris, catégories à compteurs, disponibilité, époque, grille / liste, pagination |
| Fiche livre | `/livres/:id` | Note et avis, étagère (À lire / En cours / Lu), partage, réservation, guide de lecture, extrait, livres du même genre |
| Lecteur | `/lire/:id` | Lecture verticale en une colonne, sommaire, progression en %, taille du texte, chapitre suivant en bas de page |
| Ma bibliothèque | `/ma-bibliotheque` | Objectif annuel, statistiques, livres terminés par mois, étagères En cours / À lire / Lus / Favoris / Mes avis |
| Demande de retrait | Fiche livre | Modale accessible ; demande locale, jamais transmise |
| Droits et sources | `/droits-et-sources` | Statut juridique des textes et des couvertures |
| Contact | `/contact` | Formulaire validé (aucun envoi : pas de service configuré) |
| Thèmes | En-tête | Clair / sombre × palettes Forêt (par défaut), Classique, Rose, mémorisés |
| PWA | Navigateur | Installation, fonctionnement hors ligne des pages visitées |

### Technologies

| Domaine | Outil | Pourquoi |
| --- | --- | --- |
| Interface | Vue 3, Composition API, `<script setup>` | Composants réactifs, logique réutilisable en composables |
| Outillage | Vite 8 | Serveur instantané, build optimisé avec découpage du code |
| Navigation | Vue Router 5 | URL par page, chargement différé des vues |
| État partagé | Pinia 4 | Favoris et demandes de retrait accessibles partout |
| Styles | CSS natif, propriétés personnalisées | Thèmes sans bibliothèque, aucun coût d’exécution |
| Tests | Vitest, Vue Test Utils, Playwright | Logique isolée et parcours dans un vrai navigateur |
| Documentation | Storybook 10 | Composants isolés dans tous leurs états |
| Qualité | ESLint, Oxlint, Prettier | Règles communes et formatage automatique |
| Mesure | `web-vitals` | LCP, INP, CLS mesurés en production |
| Hébergement | Vercel (principal), Netlify | Déploiement à chaque push sur `main` |

---

## 2. Structure du projet

### Objectifs

- Savoir où se trouve chaque type de fichier et où ajouter du code nouveau.

### Arborescence commentée

```text
biblio-plus/
├── .github/workflows/ci.yml      # CI : tests unitaires + Playwright à chaque push / PR sur main
├── .storybook/                   # configuration Storybook (main.js, preview.js : thèmes, routeur factice)
├── docs/
│   ├── cadrage-et-backlog.md     # contexte client, contraintes, backlog MoSCoW
│   ├── guide-plateforme.md       # ce guide (source)
│   ├── guide-plateforme.pdf      # ce guide (version imprimable, générée)
│   └── maquettes/                # maquettes SVG : accueil, catalogue, contact
├── e2e/
│   └── responsive.spec.js        # tests Playwright : largeurs, parcours, catalogue, lecteur
├── public/                       # fichiers servis tels quels à la racine du site
│   ├── data/books.json           # catalogue (13 livres)
│   ├── covers/                   # couvertures au format WebP
│   ├── icons/biblio-plus.svg     # icône de l'application
│   ├── manifest.webmanifest      # manifeste PWA (nom, couleurs, icônes)
│   ├── sw.js                     # service worker : cache et hors ligne
│   ├── _redirects                # fallback SPA pour Netlify
│   ├── robots.txt, llms.txt      # indications pour les robots
│   └── favicon.ico
├── scripts/
│   └── build-guide-pdf.mjs       # génère docs/guide-plateforme.pdf à partir du Markdown
├── src/
│   ├── main.js                   # point d'entrée : Pinia, routeur, Web Vitals, service worker
│   ├── App.vue                   # gabarit : lien d'évitement, en-tête, <RouterView>, pied de page
│   ├── reportWebVitals.js        # affiche LCP / INP / CLS dans la console en production
│   ├── assets/
│   │   ├── tokens.css            # jetons de design : couleurs, espacements, rayons, ombres, thèmes
│   │   └── base.css              # styles globaux : typographie, focus, champs, mouvement réduit
│   ├── components/               # composants réutilisables (+ *.stories.js pour Storybook)
│   │   ├── AppHeader.vue         # en-tête collant, navigation à plat (4 liens), bouton « Menu » sous 52em
│   │   ├── AppFooter.vue         # pied de page
│   │   ├── ThemeToggle.vue       # boutons thème clair/sombre et palette
│   │   ├── BaseButton.vue        # bouton ou lien selon la prop « to »
│   │   ├── BaseIcon.vue          # jeu d'icônes SVG (étoile, flèches, thème, menu, pause…)
│   │   ├── BaseCard.vue          # carte générique à slots (media, défaut, footer)
│   │   ├── BaseModal.vue         # modale : Teleport, piège du focus, Échap
│   │   ├── BookCard.vue          # carte livre : couverture, statut, favori ; grille ou liste
│   │   ├── BookList.vue          # grille animée (TransitionGroup) de BookCard
│   │   ├── BookShelf.vue         # rayon de couvertures qui défile horizontalement
│   │   ├── InfoBar.vue           # bandeau d’horaires (ouvert / fermé en ce moment)
│   │   ├── BookListSkeleton.vue  # squelette de chargement
│   │   ├── BookCarousel.vue      # carrousel accessible des coups de cœur
│   │   ├── BookPreview.vue       # aperçu Google Livres et éditions Open Library
│   │   ├── OpenLibraryResults.vue# résultats complémentaires Open Library
│   │   ├── SearchBar.vue         # champ de recherche de l'accueil
│   │   ├── StarRating.vue        # note de 1 à 5 (affichage ou saisie au clavier)
│   │   ├── ShelfSelector.vue     # étagère d'un livre : À lire, En cours, Lu
│   │   └── ShareButton.vue       # partage natif ou copie du lien
│   ├── composables/              # logique réutilisable (fonctions use…)
│   │   ├── useBooks.js           # chargement de books.json (états loading / error)
│   │   ├── useCatalogue.js       # recherche, filtres, tri, paramètres d'URL (fonctions pures)
│   │   ├── useDebounce.js        # valeur temporisée
│   │   ├── useTheme.js           # thème et palette, persistés
│   │   ├── useOpening.js         # état d’ouverture de la bibliothèque à une date donnée
│   │   ├── useFavorites.js       # adaptateur vers le store des favoris
│   │   ├── useOpenLibrary.js     # recherche Open Library avec délai, annulation, timeout
│   │   └── useBookPreview.js     # éditions / ISBN et visionneuse Google Livres
│   ├── data/bookContent.js       # guides de lecture, extraits du domaine public, droits, sources
│   ├── router/index.js           # routes, chargement différé, titre d'onglet
│   ├── stores/
│   │   ├── favorites.js          # store Pinia des favoris (localStorage)
│   │   ├── library.js            # suivi de lecture : étagère, progression, note, avis, objectif
│   │   └── reservations.js       # store des demandes de retrait (sans données personnelles)
│   └── views/                    # une vue par route
│       ├── HomeView.vue  CatalogueView.vue  BookView.vue  ReaderView.vue
│       ├── LibraryView.vue  RightsView.vue  ContactView.vue  NotFoundView.vue
│       └── __tests__/
├── index.html                    # page hôte : métadonnées, script anti-flash du thème
├── package.json                  # dépendances et scripts npm
├── vite.config.js                # plugins Vue + DevTools, alias « @ » → src
├── vitest.config.js              # environnement jsdom des tests unitaires
├── playwright.config.js          # tests navigateur sur le build (port 4173)
├── eslint.config.js .oxlintrc.json .prettierrc.json .editorconfig
├── vercel.json                   # réécriture SPA pour Vercel
├── netlify.toml                  # build Netlify (site + Storybook)
├── README.md  REVUE.md  TESTS.md
```

Les tests unitaires sont placés à côté du code qu’ils vérifient, dans un dossier `__tests__/`
(`src/components/__tests__/`, `src/composables/__tests__/`, `src/stores/__tests__/`,
`src/views/__tests__/`, `src/data/__tests__/`).

### Règles de placement

| Je veux ajouter… | Je le place dans… |
| --- | --- |
| Une page accessible par une URL | `src/views/` + une route dans `src/router/index.js` |
| Un élément d’interface réutilisé | `src/components/` (+ une histoire Storybook) |
| De la logique sans interface (calcul, appel réseau) | `src/composables/` |
| Un état partagé entre pages | `src/stores/` (Pinia) |
| Une donnée statique | `public/data/` (JSON) ou `src/data/` (module JS) |
| Une image servie telle quelle | `public/` |

---

## 3. Mise en place

### Objectifs

- Installer le projet, le lancer et connaître toutes les commandes disponibles.

### Étapes guidées

**Étape 1 · Vérifier Node.js.** Le projet exige Node 22.18 ou plus, ou Node 24.12 ou plus.

```sh
node --version
```

Résultat attendu : *une version `v22.18` ou supérieure s’affiche.*

**Étape 2 · Récupérer le code et installer les dépendances.**

```sh
git clone https://github.com/DanielleLynn-hub/biblio-plus.git
cd biblio-plus
npm install
```

Résultat attendu : *aucune erreur ; un dossier `node_modules/` est créé.*

**Étape 3 · Lancer le serveur de développement.**

```sh
npm run dev
```

Résultat attendu : *le terminal affiche `http://localhost:5173` et le site s’ouvre sans erreur.*

**Étape 4 · Installer le navigateur des tests (une seule fois).**

```sh
npx playwright install chromium
```

Résultat attendu : *Chromium est téléchargé dans le dossier `ms-playwright` de l’utilisateur.*

### Scripts npm

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run build` | Version de production optimisée dans `dist/` |
| `npm run preview` | Sert `dist/` localement pour vérifier le build |
| `npm run test:unit -- --run` | Tests unitaires Vitest (une exécution) |
| `npm run test:e2e -- --project=chromium` | Tests navigateur Playwright |
| `npm run lint` | Oxlint puis ESLint, avec corrections automatiques |
| `npm run format` | Formatage Prettier de `src/` |
| `npm run storybook` | Documentation des composants sur `http://localhost:6006` |
| `npm run build:deploy` | Site + Storybook (`dist/storybook`) |
| `npm run docs:pdf` | Régénère `docs/guide-plateforme.pdf` |

---

## 4. Architecture applicative

### Objectifs

- Comprendre comment l’application démarre, s’affiche et passe d’une page à l’autre.

### Notions clés

**Le point d’entrée** charge les styles globaux, crée l’application, branche Pinia et le routeur, puis,
en production seulement, les mesures de performance et le service worker.

```js
// src/main.js
import './assets/tokens.css'
import './assets/base.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { reportWebVitals } from './reportWebVitals'

createApp(App).use(createPinia()).use(router).mount('#app')

if (import.meta.env.PROD) {
  reportWebVitals()
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((error) => {
        console.error('Échec de l’enregistrement du service worker :', error)
      })
    })
  }
}
```

**Le gabarit** est identique sur toutes les pages. Le lien d’évitement permet aux utilisateurs du clavier
d’aller directement au contenu.

```vue
<!-- src/App.vue -->
<template>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <AppHeader />
  <main id="contenu"><RouterView /></main>
  <AppFooter />
</template>
```

**Le routeur** associe une URL à une vue. Seul l’accueil est chargé immédiatement ; les autres vues
sont des fonctions `import()` : Vite en fait des fichiers séparés, téléchargés à la première visite
(*lazy loading*). Une garde de navigation met à jour le titre de l’onglet.

```js
// src/router/index.js (extrait)
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', meta: { title: 'Accueil' }, component: HomeView },
    { path: '/catalogue', name: 'catalogue', meta: { title: 'Catalogue' },
      component: () => import('@/views/CatalogueView.vue') },
    { path: '/livres/:id', name: 'book', meta: { title: 'Fiche livre' }, props: true,
      component: () => import('@/views/BookView.vue') },
    { path: '/lire/:id', name: 'reader', meta: { title: 'Lecture' }, props: true,
      component: () => import('@/views/ReaderView.vue') },
    { path: '/ma-bibliotheque', name: 'library', meta: { title: 'Ma bibliothèque' },
      component: () => import('@/views/LibraryView.vue') },
    { path: '/favoris', redirect: { name: 'library', query: { etagere: 'favoris' } } },   // ancienne adresse
    // … droits-et-sources, contact
    { path: '/:pathMatch(.*)*', name: 'not-found', meta: { title: 'Page introuvable' },
      component: () => import('@/views/NotFoundView.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  document.title = (to.meta.title ? to.meta.title + ' · ' : '') + 'Biblio+'
})
```

`props: true` transmet le paramètre `:id` de l’URL comme *prop* de la vue : `BookView` reçoit
`id` sans dépendre directement du routeur, ce qui la rend plus simple à tester.

### Parcours d’une requête

```text
URL /livres/3
  └─► Vue Router : route « book », props { id: '3' }
        └─► BookView.vue (chargée à la demande)
              ├─ useBooks().load() ──► fetch /data/books.json
              ├─ getBookRights(book) ──► src/data/bookContent.js
              ├─ useFavoritesStore()  ──► Pinia ⇄ localStorage
              └─ <BookPreview> ──────► Open Library + Google Livres
```

### Étapes guidées

**Étape 1 ·** Ouvrir l’onglet *Réseau* des outils de développement (F12), puis naviguer de l’accueil
au catalogue.

Résultat attendu : *un fichier `CatalogueView-xxxx.js` est téléchargé au premier passage seulement.*

**Étape 2 ·** Saisir une URL inconnue, par exemple `/abc`.

Résultat attendu : *la page 404 s’affiche et l’onglet indique « Page introuvable · Biblio+ ».*

---

## 5. Design system

### Objectifs

- Utiliser les jetons de design au lieu de valeurs codées en dur.
- Comprendre comment fonctionnent les thèmes et les palettes.

### Notions clés

**Une direction : librairie, appli de lecture et médiathèque.** L’interface emprunte à trois univers :
- **la librairie en ligne** : des rayons de couvertures qui défilent, des couvertures posées sur un fond
  doux, sans cadres ;
- **l’appli de lecture** : « Reprendre la lecture » en tête d’accueil, une typographie de lecture, beaucoup
  d’air ;
- **la médiathèque** : un bandeau d’horaires en haut de chaque page, les rendez-vous et les infos pratiques.

**Trois palettes, la Forêt par défaut.** La palette **Forêt** (page blanche, vert émeraude) s’affiche à la
première visite. **Classique** (bleu de reliure) et **Rose** se choisissent dans le menu de palette de
l’en-tête. Chacune existe en clair et en sombre, soit six combinaisons.

| Rôle | Jeton | Forêt clair | Forêt sombre |
| --- | --- | --- | --- |
| Fond de page, en-tête | `--color-bg`, `--color-surface` | `#ffffff` | `#0f1412` / `#151b18` |
| Bandeaux et fonds doux (pas de bordures) | `--color-band` | `#f2f5f3` | `#18201c` |
| Bandeau d’horaires, pied de page | `--color-ink` | `#102119` | `#0a0f0c` |
| Texte | `--color-text` | `#15201b` | `#eef3f0` |
| Texte secondaire | `--color-muted` | `#5a6660` | `#a9b5af` |
| Actions, liens, focus | `--color-primary` | `#0b6b4b` | `#6fd1a6` |
| Cotes | `--color-cote` | `#4f5c55` | `#b5c2bb` |
| Étoiles de notation | `--color-star` | `#c98a00` | `#e8b04e` |
| Barres de graphique | `--color-chart` | `#0e7a55` | `#43a87e` |
| Ombre des couvertures | `--shadow-cover` | ombre double, courte et diffuse | idem, plus dense |

La couleur des graphiques (`--color-chart`) a été vérifiée avec un outil de validation (luminosité dans
la bonne plage, chroma suffisant pour ne pas paraître grise, contraste ≥ 3:1 avec le fond).

Tous les couples texte / fond respectent le contraste AA (4,5:1 au minimum).

**Les jetons** (*design tokens*) sont des propriétés CSS personnalisées déclarées une seule fois. Les
composants n’utilisent que ces variables : changer un thème revient à redéfinir les variables.

```css
/* src/assets/tokens.css (extrait) — palette Forêt (par défaut), thème clair */
:root {
  --font-base: "Public Sans Variable", "Public Sans", "Segoe UI", system-ui, sans-serif;
  --font-title: "Literata Variable", "Literata", "Iowan Old Style", Georgia, serif;
  --font-book: "Literata Variable", "Literata", "Iowan Old Style", Georgia, serif;
  --color-bg: #ffffff;
  --color-band: #f2f5f3;
  --color-ink: #102119;
  --color-primary: #0b6b4b;
  --color-cote: #4f5c55;
  --color-chart: #0e7a55;
  --color-text: #15201b;
  --shadow-cover: 0 1px 2px rgba(16, 33, 25, .18), 0 8px 18px rgba(16, 33, 25, .16);
  --radius: 6px;
  --radius-lg: 10px;
  --gutter: max(var(--space-4), calc((100% - 80rem) / 2 + var(--space-6)));
}
:root[data-theme="dark"] { --color-bg: #0f1412; --color-band: #18201c; --color-primary: #6fd1a6; /* … */ }
:root[data-palette="classic"] { --color-primary: #1f4e79; /* … */ }
:root[data-palette="rose"] { --color-primary: #4a3b75; /* … */ }
```

`--gutter` calcule la marge latérale : au moins 1 rem sur mobile, puis assez pour centrer un contenu de
80 rem sur grand écran, sans aucune media query. L’en-tête, chaque page (`.page`) et le pied de page
utilisent tous cette même marge : leurs contenus s’alignent au pixel près.

```css
/* src/assets/base.css */
.page { width: 100%; padding: clamp(var(--space-6), 4vw, var(--space-8)) var(--gutter); }
```

**Deux réglages indépendants**, posés sur `<html>` : `data-theme` (`light` / `dark`) et `data-palette`
(`forest` / `classic` / `rose`). Le composable `useTheme` les applique et les mémorise.

```js
// src/composables/useTheme.js (extrait)
const theme = ref(initialTheme())       // choix mémorisé, sinon préférence du système
const palette = ref(initialPalette())   // 'forest' par défaut

function apply(value, selectedPalette) {
  document.documentElement.dataset.theme = value
  document.documentElement.dataset.palette = selectedPalette
}

export function useTheme() {
  const isDark = computed(() => theme.value === 'dark')
  function toggle() {
    theme.value = isDark.value ? 'light' : 'dark'
    apply(theme.value, palette.value)
    try { localStorage.setItem('biblio-plus:theme', theme.value) } catch (error) { console.warn(error) }
  }
  /** Choisit une palette parmi PALETTES ; une valeur inconnue est ignorée. */
  function setPalette(value) {
    if (!isPalette(value)) return
    palette.value = value
    apply(theme.value, palette.value)
    try { localStorage.setItem('biblio-plus:palette', value) } catch (error) { console.warn(error) }
  }
  return { theme, isDark, palette, isRose, toggle, setPalette }
}
```

**Éviter le flash de mauvais thème.** Vue ne s’exécute qu’après le téléchargement du JavaScript. Un petit
script placé dans `<head>` applique le thème et la palette **avant le premier affichage**.

```html
<!-- index.html -->
<script>
  (function () {
    try {
      var t = localStorage.getItem('biblio-plus:theme')
      if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      document.documentElement.dataset.theme = t
      document.documentElement.dataset.palette = localStorage.getItem('biblio-plus:palette') === 'rose' ? 'rose' : 'forest'
    } catch (e) {}
  })()
</script>
```

**Deux familles, deux rôles.** Les **titres** et tout ce qui touche aux livres (titres d’œuvres, texte de
lecture) utilisent **Literata**, une police à empattements dessinée pour la lecture sur écran. L’interface
(menus, boutons, formulaires) utilise **Public Sans**, une linéale sobre conçue pour les services publics.
Les deux sont **hébergées avec l’application** (paquets `@fontsource-variable/…` importés dans `main.js`) :
aucun appel à un service externe, et elles restent disponibles hors ligne. Le navigateur ne télécharge
que le sous-ensemble latin (environ 27 Ko par police). Les titres grandissent avec l’écran grâce à
`clamp(minimum, valeur fluide, maximum)`.

```js
// src/main.js
import '@fontsource-variable/literata'
import '@fontsource-variable/public-sans'
```

```css
/* src/assets/base.css */
h1, h2, h3 { font-family: var(--font-title); font-weight: 600; line-height: 1.15; letter-spacing: -0.01em; }
h1 { font-size: clamp(2rem, 2.4vw + 1.1rem, 3rem); }
h2 { font-size: clamp(1.4rem, 1vw + 1rem, 1.85rem); }
:focus-visible { outline: 3px solid var(--color-primary); outline-offset: 2px; }

/* Cote de rangement : l'étiquette collée au dos des livres */
.cote { display: inline-block; padding: 1px 6px; border: 1px solid var(--color-accent); border-radius: 2px;
  color: var(--color-accent); font-size: .75rem; font-weight: 700; letter-spacing: .04em;
  font-variant-numeric: tabular-nums; white-space: nowrap; }
```

### Étapes guidées

**Étape 1 ·** Cliquer sur « Thème sombre », ouvrir le menu de palette et choisir « Rose », puis recharger la page.

Résultat attendu : *le site reste en Rose sombre, sans afficher brièvement l’ancien thème.*

**Étape 2 ·** Dans F12 > Éléments, modifier `--color-primary` sur `:root`.

Résultat attendu : *boutons, liens et contours de focus changent tous en même temps.*

---

## 6. Composants

### Objectifs

- Connaître les composants disponibles, leurs *props* et leurs événements.
- Comprendre trois techniques clés : les slots, `Teleport` et le piège du focus.

### Catalogue des composants

| Composant | Props principales | Événements | Rôle |
| --- | --- | --- | --- |
| `BaseButton` | `variant` (`primary`, `ghost`), `to` | `click` natif | Bouton, ou lien `RouterLink` si `to` est fourni |
| `BaseIcon` | `name`, `size`, `filled` | — | Icône SVG décorative ; le nom accessible est porté par le bouton |
| `BaseCard` | — (slots `media`, défaut, `footer`) | — | Cadre de carte commun |
| `BookCard` | `book`, `favorite`, `eager`, `layout` (`grid`, `list`) | `toggle-favorite` | Carte d’un livre |
| `BookList` | `books`, `favorites`, `layout` | `toggle-favorite` | Grille animée de cartes (2 à 6 colonnes) |
| `BookShelf` | `title`, `books`, `favorites`, `link`, `linkLabel` | `toggle-favorite` | Rayon de couvertures qui défile, flèches sur grand écran |
| `InfoBar` | — | — | Bandeau d’horaires : ouvert ou fermé en ce moment |
| `BookListSkeleton` | `count` | — | Squelette pendant le chargement |
| `BookCarousel` | `items`, `favorites`, `interval` | `toggle-favorite` | Carrousel des coups de cœur |
| `BaseModal` | `open`, `title` | `close` | Fenêtre modale accessible |
| `SearchBar` | `v-model` | `search` | Recherche de l’accueil |
| `ThemeToggle` | — | — | Thème et palette |
| `BookPreview` | `book` | — | Aperçu officiel et éditions |
| `StarRating` | `v-model` (0 à 5), `readonly`, `size`, `label` | `update:modelValue` | Note en étoiles : image accessible, ou boutons radio au clavier |
| `ShelfSelector` | `bookId` | — | Étagère du livre (À lire, En cours, Lu) ; un second clic retire |
| `ShareButton` | `title`, `text`, `url` | — | Feuille de partage native, sinon copie du lien avec message |
| `OpenLibraryResults` | `query` | — | Résultats Open Library |

### Notions clés

**Les slots** rendent un composant générique. `BaseCard` fournit le cadre ; `BookCard` y place une
couverture et un contenu.

```vue
<!-- src/components/BaseCard.vue -->
<template>
  <article class="base-card">
    <div v-if="$slots.media" class="base-card__media"><slot name="media" /></div>
    <div class="base-card__body"><slot /></div>
    <footer v-if="$slots.footer" class="base-card__footer"><slot name="footer" /></footer>
  </article>
</template>
```

**Une carte sans cadre, entièrement cliquable.** `BookCard` n’a ni bordure ni fond : la couverture est
posée sur un fond doux (`--color-band`) et remonte légèrement au survol. Le lien du titre est étendu à
toute la carte grâce à un pseudo-élément ; l’étoile de favori passe au-dessus (`z-index: 2`) et reste
cliquable séparément.

```css
/* src/components/BookCard.vue (extrait) */
.book-card { position: relative; border: 0; background: transparent; }
.book-card__art { position: relative; aspect-ratio: 3 / 4; border-radius: var(--radius); background: var(--color-band); }
.book-card__cover { position: absolute; inset: 7% 10%; width: 80%; height: 86%; object-fit: contain; }
.book-card__title a::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.book-card__fav { position: absolute; z-index: 2; top: var(--space-2); right: var(--space-2); }
```

**Un rayon qui défile.** `BookShelf` aligne les cartes sur une seule ligne (`grid-auto-flow: column`) et
laisse défiler au doigt, à la molette ou avec les flèches. `scroll-snap` cale chaque couverture au bord.
Les flèches se désactivent aux extrémités.

```js
// src/components/BookShelf.vue (extrait)
function update() {
  const el = track.value
  canPrev.value = el.scrollLeft > 4
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}
function scroll(direction) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  track.value.scrollBy({ left: direction * track.value.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' })
}
```

```css
.shelf-row__track { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(9.5rem, 42%);
  overflow-x: auto; scroll-snap-type: x mandatory; }
@media (min-width: 64em) {
  .shelf-row__track { grid-auto-columns: calc((100% - 5 * var(--space-6)) / 6); } /* 6 couvertures visibles */
}
```

> Piège rencontré : un rayon placé dans une grille CSS sans `grid-template-columns: minmax(0, 1fr)` élargit
> toute la page (la piste prend la largeur de toutes les cartes). Le test « sans débordement horizontal »
> l’a détecté à 375 px.

**Les horaires, calculés.** `useOpening.js` donne l’état d’ouverture pour une date donnée ; `InfoBar`
l’affiche et le recalcule chaque minute. Comme la fonction reçoit la date en paramètre, elle se teste sans
dépendre de l’heure réelle.

```js
// src/composables/useOpening.js (extrait)
export function openingStatus(date = new Date()) {
  const isOpenDay = OPEN_DAYS.includes(date.getDay())
  const hour = date.getHours() + date.getMinutes() / 60
  if (isOpenDay && hour >= OPEN_HOUR && hour < CLOSE_HOUR) {
    return { open: true, label: `Ouvert aujourd’hui jusqu’à ${CLOSE_HOUR} h` }
  }
  if (isOpenDay && hour < OPEN_HOUR) return { open: false, label: `Fermé, ouverture aujourd’hui à ${OPEN_HOUR} h` }
  return { open: false, label: `Fermé, réouverture ${nextOpeningDay(date)} à ${OPEN_HOUR} h` }
}
```

**Un événement plutôt qu’un store dans la carte.** `BookCard` ne connaît pas Pinia : il émet
`toggle-favorite` avec l’identifiant du livre. C’est la vue qui décide quoi en faire. La carte reste
réutilisable et facile à tester.

```vue
<!-- src/components/BookCard.vue (extrait) -->
<button class="book-card__fav" type="button" :aria-pressed="favorite"
  :aria-label="favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
  @click="emit('toggle-favorite', book.id)">
  {{ favorite ? '★' : '☆' }}
</button>
```

**La modale** est rendue directement dans `<body>` grâce à `<Teleport>`, ce qui évite les problèmes
d’empilement (`z-index`, `overflow`). À l’ouverture, elle mémorise l’élément actif et prend le focus ; à la
fermeture, elle le rend. Tab et Maj+Tab restent prisonniers de la fenêtre (*focus trap*).

```vue
<!-- src/components/BaseModal.vue (extrait) -->
<script setup>
const props = defineProps({ open: Boolean, title: String })
const emit = defineEmits(['close'])
const dialog = ref(null)
let previouslyFocused = null

watch(() => props.open, async (isOpen) => {
  if (isOpen) {
    previouslyFocused = document.activeElement
    await nextTick()            // attendre que la fenêtre soit dans le DOM
    dialog.value?.focus()
  } else if (previouslyFocused?.isConnected) {
    previouslyFocused.focus()   // restituer le focus au bouton d'origine
  }
}, { immediate: true })

function onKeydown(event) {
  if (event.key === 'Escape') { event.preventDefault(); emit('close'); return }
  // Tab : du dernier élément focusable on revient au premier (et inversement avec Maj)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="modal" @click.self="emit('close')" @keydown="onKeydown">
        <div ref="dialog" class="modal__dialog" role="dialog" aria-modal="true"
          aria-labelledby="modal-title" tabindex="-1">
          <h2 id="modal-title">{{ title }}</h2>
          <slot />
          <button type="button" class="modal__close" @click="emit('close')">Fermer</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
```

**Des icônes, pas des caractères.** Les symboles Unicode (☆ ☾ ☰ ←) s’affichent différemment selon le
système et la police : sur certains téléphones, ils deviennent des émojis colorés. `BaseIcon` dessine des
icônes SVG au trait, de la même épaisseur partout. Elles héritent de la couleur du texte (`currentColor`).
Elles sont toujours `aria-hidden` : c’est le bouton qui porte le nom accessible.

```vue
<!-- utilisation -->
<button type="button" :aria-pressed="favorite"
  :aria-label="favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'">
  <BaseIcon name="star" :filled="favorite" />
</button>
```

**Le carrousel** respecte les règles d’accessibilité : boutons explicites, flèches du clavier, annonce
vocale, pause au survol et au focus, et **aucun défilement automatique** quand l’utilisateur a demandé à
réduire les animations. Ses contrôles forment une seule barre : précédent, indicateurs de position
cliquables, suivant, et un bouton Pause en icône de 44 × 44 px. Sous 30 rem, les indicateurs passent sur
leur propre ligne pour que rien ne se chevauche.

```css
/* src/components/BookCarousel.vue */
.carousel__controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.carousel__dots button { width: 24px; height: 44px; }         /* cible tactile suffisante */
.carousel__dots button[aria-current='true'] span { width: 20px; background: var(--color-accent); }
@media (max-width: 30rem) {
  .carousel__dots { order: -1; flex-basis: 100%; }             /* indicateurs au-dessus des boutons */
  .carousel__autoplay { margin-left: auto; }
}
```

> Erreur corrigée : une règle `.carousel__controls button { width: 44px; height: 44px }` visait *tous* les
> boutons de la barre, y compris « Pause », dont le texte débordait alors d’un cercle de 44 px. On cible
> désormais une classe précise (`.carousel__icon-button`) plutôt qu’un sélecteur de type trop large.

```js
// src/components/BookCarousel.vue (extrait)
const paused = computed(() => hovered.value || focusWithin.value || !autoplayEnabled.value)
const liveMode = computed(() => paused.value ? 'polite' : 'off') // pas d'annonce pendant le défilement auto

function updateTimer() {
  clearInterval(timer)
  if (!autoplayEnabled.value || reducedMotion.value || paused.value || props.items.length < 2) return
  timer = setInterval(next, props.interval)
}

onMounted(() => {
  motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  reducedMotion.value = motionQuery?.matches ?? false
  autoplayEnabled.value = !reducedMotion.value
  motionQuery?.addEventListener?.('change', onMotionChange)
  updateTimer()
})
onBeforeUnmount(() => {          // aucune minuterie ni écouteur ne survit à la page
  clearInterval(timer)
  motionQuery?.removeEventListener?.('change', onMotionChange)
})
```

### Étapes guidées

**Étape 1 ·** Lancer `npm run storybook` et ouvrir *BookCard*.

Résultat attendu : *les variantes « disponible », « emprunté » et « favori » s’affichent ; le panneau
Controls modifie les props en direct.*

**Étape 2 ·** Sur une fiche livre, ouvrir « Demander un retrait » au clavier, appuyer plusieurs fois sur
Tab, puis sur Échap.

Résultat attendu : *le focus ne sort jamais de la fenêtre ; Échap la ferme et le focus revient sur le
bouton.*

---

## 7. Données et état partagé

### Objectifs

- Charger des données avec gestion des états *chargement* et *erreur*.
- Partager un état entre composants distants avec Pinia et le persister.

### Format d’un livre

```json
{
  "id": 2,
  "title": "Germinal",
  "author": "Émile Zola",
  "category": "Roman",
  "year": 1885,
  "available": false,
  "cover": "/covers/germinal.webp",
  "summary": "La vie et la révolte des mineurs dans le nord de la France."
}
```

### Notions clés

**Un composable de chargement** expose trois références : les données, l’indicateur de chargement et
l’erreur. Chaque vue affiche un squelette, un message d’erreur avec « Réessayer », ou le résultat.

```js
// src/composables/useBooks.js
export function useBooks() {
  const books = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function load() {
    loading.value = true
    error.value = null
    try {
      const res = await fetch(import.meta.env.BASE_URL + 'data/books.json')
      if (!res.ok) throw new Error('Erreur HTTP ' + res.status)
      books.value = await res.json()
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }
  return { books, loading, error, load }
}
```

**Le store des favoris** est utilisé par les cartes, le carrousel, la fiche, l’en-tête (badge) et la page
Favoris. Il relit `localStorage` de façon défensive (donnée absente ou corrompue → liste vide) et
continue de fonctionner en mémoire si le stockage est indisponible (navigation privée).

```js
// src/stores/favorites.js
const KEY = 'biblio:favorites'

function readFavorites() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref(readFavorites())
  const count = computed(() => ids.value.length)
  const has = (id) => ids.value.includes(id)

  function toggle(id) {
    ids.value = has(id) ? ids.value.filter((favoriteId) => favoriteId !== id) : [...ids.value, id]
    try { localStorage.setItem(KEY, JSON.stringify(ids.value)) } catch { /* état conservé en mémoire */ }
  }
  return { ids, count, has, toggle }
})
```

**Le store des demandes de retrait applique la minimisation des données.** Biblio+ n’étant relié à aucun
système de prêt, il ne conserve que l’identifiant du livre et la date choisie, **jamais de nom ni
d’e-mail**. Au chargement, il nettoie aussi les anciennes entrées qui contenaient des coordonnées.

```js
// src/stores/reservations.js (extrait)
const items = stored
  .filter((item) => item && Number.isInteger(Number(item.bookId)) && item.pickupDate && item.date)
  .map(({ bookId, pickupDate, date }) => ({ bookId: Number(bookId), pickupDate, date }))

function add({ bookId, pickupDate }) {
  const item = { bookId, pickupDate, date: new Date().toISOString() }
  const nextItems = [...items.value, item]
  localStorage.setItem(KEY, JSON.stringify(nextItems)) // lève une erreur si impossible → message à l'écran
  items.value = nextItems
}
```

**La temporisation** (*debounce*) évite de recalculer à chaque frappe. La minuterie est nettoyée quand
le composant disparaît (`onScopeDispose`).

```js
// src/composables/useDebounce.js
export function useDebounce(source, delay = 300) {
  const debounced = ref(source.value)
  let timer
  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => { debounced.value = value }, delay)
  })
  onScopeDispose(() => clearTimeout(timer))
  return debounced
}
```

**Le suivi de lecture** (`src/stores/library.js`) mémorise, pour chaque livre, son étagère, sa
progression, la note et l’avis du lecteur, ainsi que l’objectif annuel. Les règles métier sont dans le
store, pas dans les vues : commencer un livre le passe « En cours », atteindre 100 % le passe « Lu ».

```js
// src/stores/library.js (extrait)
export const STATUSES = [
  { value: 'reading', label: 'En cours' },
  { value: 'to-read', label: 'À lire' },
  { value: 'read', label: 'Lu' },
]

/** Progression en pourcentage ; commencer un livre le passe « En cours », le finir le passe « Lu ». */
function setProgress(id, percent, now = new Date()) {
  const progress = clamp(Math.round(percent), 0, 100)
  const current = entries.value[id] ?? blank()
  if (progress >= 100) return setStatus(id, 'read', now)
  const patch = { progress }
  if (progress > 0 && current.status !== 'read') {
    patch.status = 'reading'
    patch.startedAt = current.startedAt ?? now.toISOString()
  }
  update(id, patch, now)
}

/** Nombre de livres terminés pour chacun des `months` derniers mois (le mois courant en dernier). */
function finishedByMonth(months = 6, now = new Date()) { /* … */ }
```

Le paramètre `now` vaut la date du jour par défaut. Les tests lui passent une date fixe, ce qui rend le
calcul « livres terminés par mois » vérifiable sans dépendre du jour où l’on lance les tests.

La page **Ma bibliothèque** (`LibraryView.vue`) affiche :

| Bloc | Contenu |
| --- | --- |
| Objectif | « 3 sur 12 livres lus », jauge (`role="progressbar"`), objectif modifiable |
| Compteurs | En cours, À lire, Lus, note moyenne |
| Graphique | Livres terminés sur les 6 derniers mois : une seule série (pas de légende), échelle d’au moins 4, valeur affichée sur la barre la plus haute, info-bulle au survol, **tableau équivalent** pour les lecteurs d’écran |
| Étagères | En cours (avec progression et « Reprendre »), À lire, Lus, Favoris, Mes avis ; l’étagère ouverte est dans l’URL (`?etagere=lus`) |

### Étapes guidées

**Étape 1 ·** Ajouter trois favoris, recharger, puis ouvrir F12 > Application > Local Storage.

Résultat attendu : *la clé `biblio:favorites` contient trois identifiants ; le badge de l’en-tête indique 3.*

**Étape 2 ·** Remplacer la valeur de la clé par `abc` et recharger.

Résultat attendu : *aucune erreur : la liste repart vide.*

---

## 8. Catalogue : recherche, filtres et tri

### Objectifs

- Séparer la logique métier (fonctions pures) de l’affichage (vue).
- Proposer un tri et des filtres de niveau professionnel, et une URL partageable.

### Ce que voit l’utilisateur

| Élément | Comportement |
| --- | --- |
| Recherche | Titre, auteur **ou cote**, insensible à la casse et aux accents (« emile » trouve « Émile », « r zol » trouve Germinal) ; bouton × pour effacer |
| Trier par | Pertinence · Titre A → Z · Titre Z → A · Auteur par nom · Parution récentes · Parution anciennes · Disponibles en premier |
| Catégories | Puces avec le **nombre de résultats** selon les autres filtres ; une catégorie vide est désactivée |
| Disponibilité | Contrôle segmenté Tous / Disponibles / Empruntés |
| Époque | Avant 1900 · 1900–1959 · 1960–1999 · Depuis 2000 |
| Filtres actifs | Étiquettes supprimables une à une, « Tout effacer » |
| Résultats | « 4 résultats sur 13 · affichés 1–4 », annoncé aux lecteurs d’écran |
| Affichage | Grille ou liste |
| Pagination | Numéros de page, page courante signalée (`aria-current`) |
| Mobile | Disponibilité et époque regroupées derrière un bouton « Filtres » avec compteur |

### Notions clés

**Des fonctions pures.** `src/composables/useCatalogue.js` ne touche ni au DOM ni au routeur : on lui
donne des livres et des critères, il rend un résultat. C’est ce qui permet de le tester en quelques
millisecondes.

**Comparer comme une bibliothèque.** Un tri avec `>` place « Émile » après « Zola », car les lettres
accentuées ont un code supérieur. `Intl.Collator('fr')` applique l’ordre alphabétique français.

```js
// src/composables/useCatalogue.js (extraits)
const collator = new Intl.Collator('fr', { sensitivity: 'base', numeric: true })

/** Minuscule et sans accents : « Émile » et « emile » deviennent identiques. */
export function normalize(value = '') {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/** Nom de famille approché (dernier mot) : « Simone de Beauvoir » → « Beauvoir ». */
export function authorSortKey(author = '') {
  const parts = author.trim().split(/\s+/)
  return parts[parts.length - 1] || ''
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
```

**La cote de rangement** est calculée comme dans une bibliothèque publique : l’indice Dewey pour les
documentaires (champ `dewey` de `books.json`), « R » pour les romans, « JR » pour les romans jeunesse,
puis les trois premières lettres du nom de l’auteur.

```js
const COTE_PREFIX = { Roman: 'R', Jeunesse: 'JR' }

export function callNumber(book) {
  const author = normalize(authorSortKey(book.author)).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase()
  const prefix = book.dewey ?? COTE_PREFIX[book.category] ?? ''
  return [prefix, author].filter(Boolean).join(' ')
}
// « Émile Zola » → « R ZOL » ; « Simone de Beauvoir », Dewey 305.4 → « 305.4 BEA »
```

**La pertinence** classe d’abord les titres qui commencent par la recherche, puis ceux qui la contiennent,
puis les correspondances sur l’auteur. Sans recherche, on garde l’ordre éditorial du catalogue.

```js
export function relevance(book, q) {
  const needle = normalize(q)
  if (!needle) return 0
  const title = normalize(book.title)
  if (title.startsWith(needle)) return 3
  if (title.includes(needle)) return 2
  if (normalize(book.author).includes(needle)) return 1
  return 0
}

const comparators = {
  'title-asc': (a, b) => collator.compare(a.title, b.title),
  'title-desc': (a, b) => collator.compare(b.title, a.title),
  'author-asc': (a, b) => collator.compare(authorSortKey(a.author), authorSortKey(b.author))
    || collator.compare(a.title, b.title),                // départage par titre
  'year-desc': (a, b) => b.year - a.year || collator.compare(a.title, b.title),
  'year-asc': (a, b) => a.year - b.year || collator.compare(a.title, b.title),
  'available-first': (a, b) => Number(b.available) - Number(a.available) || collator.compare(a.title, b.title),
}

/** Renvoie une copie triée ; le tableau d'origine n'est jamais modifié. */
export function sortBooks(books, sort = 'relevance', q = '') {
  const list = [...books]
  if (sort === 'relevance') return list.sort((a, b) => relevance(b, q) - relevance(a, q) || a.id - b.id)
  return list.sort(comparators[sort] ?? (() => 0))
}
```

Chaque comparateur a un **critère de départage** (`||`) : deux livres de la même année restent dans un
ordre stable et prévisible.

**Filtres combinés et compteurs à facettes.** Le compte affiché sur chaque catégorie tient compte des
autres filtres actifs : avec « Disponibles », la puce Roman indique combien de romans sont disponibles.

```js
export function filterBooks(books, { q = '', category = '', availability = '', period = '' } = {}) {
  const needle = normalize(q)
  const periodTest = PERIOD_OPTIONS.find((option) => option.value === period)?.test ?? (() => true)
  return books.filter((book) =>
    (!category || book.category === category)
    && (!availability || (availability === 'available') === Boolean(book.available))
    && periodTest(book.year)
    && (!needle || normalize(book.title + ' ' + book.author).includes(needle)))
}

export function categoryCounts(books, criteria) {
  const base = filterBooks(books, { ...criteria, category: '' })   // tous les filtres sauf la catégorie
  const counts = new Map()
  for (const book of base) counts.set(book.category, (counts.get(book.category) ?? 0) + 1)
  return [...new Set(books.map((book) => book.category))]
    .sort(collator.compare)
    .map((name) => ({ name, count: counts.get(name) ?? 0 }))
}
```

**L’URL comme mémoire.** Les critères sont écrits dans l’URL :
`/catalogue?q=hugo&category=Roman&dispo=available&tri=year-desc&vue=liste&page=2`. Le lien se partage
et se met en favori, et les boutons Précédent / Suivant du navigateur fonctionnent. Les valeurs par
défaut ne sont pas écrites, ce qui garde l’URL courte, et une valeur inconnue est ignorée.

```js
export function criteriaFromQuery(query = {}) {
  const text = (key) => (typeof query[key] === 'string' ? query[key] : '')
  const page = Number.parseInt(text('page'), 10)
  return {
    q: text('q'),
    category: text('category'),
    availability: isKnown(AVAILABILITY_OPTIONS, text('dispo')) ? text('dispo') : '',
    period: isKnown(PERIOD_OPTIONS, text('epoque')) ? text('epoque') : '',
    sort: isKnown(SORT_OPTIONS, text('tri')) ? text('tri') : 'relevance',
    view: text('vue') === 'liste' ? 'liste' : 'grille',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}
```

**La vue ne fait qu’assembler.** Une seule source de vérité (`criteria`), synchronisée dans les deux sens
avec l’URL. `router.replace` évite d’ajouter une entrée d’historique à chaque frappe.

```js
// src/views/CatalogueView.vue (extrait)
const criteria = reactive(criteriaFromQuery(route.query))
const rawQuery = ref(criteria.q)
const query = useDebounce(rawQuery, 300)

/** Toute modification d'un critère ramène à la page 1, sauf un changement de page explicite. */
function update(patch) {
  Object.assign(criteria, { page: 1 }, patch)
}
watch(query, (value) => update({ q: value }))

// Critères → URL
watch(() => criteriaToQuery(criteria), (next) => {
  if (!sameQuery(next, criteriaToQuery(criteriaFromQuery(route.query)))) router.replace({ query: next })
})
// URL → critères (lien « Roman » de l'accueil, bouton Précédent du navigateur)
watch(() => route.query, (value) => {
  const next = criteriaFromQuery(value)
  if (sameQuery(criteriaToQuery(next), criteriaToQuery(criteria))) return
  Object.assign(criteria, next)
  if (next.q !== rawQuery.value) rawQuery.value = next.q
})

const categories = computed(() => categoryCounts(books.value, criteria))
const filtered = computed(() => sortBooks(filterBooks(books.value, criteria), criteria.sort, criteria.q))
const PER_PAGE = 12 // divisible par 2, 3, 4 et 6 : les lignes de la grille sont toujours pleines
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const currentPage = computed(() => Math.min(criteria.page, pageCount.value))
const visible = computed(() =>
  filtered.value.slice((currentPage.value - 1) * PER_PAGE, currentPage.value * PER_PAGE))
```

**Le contrôle segmenté reste accessible.** Ce sont de vrais boutons radio, masqués visuellement mais
toujours utilisables au clavier (flèches). Le contour de focus est reporté sur l’étiquette grâce à `:has()`.

```vue
<fieldset class="segmented">
  <legend>Disponibilité</legend>
  <div class="segmented__options">
    <label v-for="option in AVAILABILITY_OPTIONS" :key="option.value"
      :class="{ 'is-active': criteria.availability === option.value }">
      <input type="radio" name="availability" :value="option.value"
        :checked="criteria.availability === option.value"
        @change="update({ availability: option.value })" />
      {{ option.label }}
    </label>
  </div>
</fieldset>
```

```css
.segmented__options input { position: absolute; opacity: 0; pointer-events: none; }
.segmented__options label:has(input:focus-visible) { outline: 3px solid var(--color-primary); }
```

### Étapes guidées

**Étape 1 ·** Sur `/catalogue`, choisir « Parution : plus récentes », cliquer sur « Roman » puis sur
« Disponibles ».

Résultat attendu : *l’URL contient `tri=year-desc&category=Roman&dispo=available` ; les étiquettes Roman
et Disponibles apparaissent sous la barre ; aucun livre « Emprunté » n’est affiché.*

**Étape 2 ·** Copier l’URL dans un nouvel onglet.

Résultat attendu : *exactement les mêmes critères et les mêmes résultats.*

**Étape 3 ·** Sur l’accueil, taper `emile zola` puis Entrée.

Résultat attendu : *le catalogue s’ouvre sur `?q=emile+zola` et affiche Germinal.*

**Étape 4 ·** Lancer les tests de la logique.

```sh
npx vitest run src/composables/__tests__/useCatalogue.spec.js
```

Résultat attendu : *13 tests réussis.*

---

## 9. Fiches, lecteur et droits d’auteur

### Objectifs

- Comprendre comment la plateforme distingue œuvres du domaine public et œuvres protégées.
- Charger un texte distant sans risque de sécurité.

### Notions clés

**Une règle simple, appliquée partout :** un texte n’est reproduit que s’il est dans le domaine public
(auteur mort depuis plus de 70 ans) et que sa source est citée. Pour les œuvres protégées, la plateforme
propose uniquement des **liens vers les aperçus officiels** et un **guide de lecture original**.

```js
// src/data/bookContent.js (extrait)
export const bookContent = {
  2: {
    edition: 'G. Charpentier, 1885',
    readingPage: 'Germinal/Texte_entier',
    readingMode: 'work',
    sourceName: 'Wikisource, édition G. Charpentier (1885)',
    rights: 'Œuvre originale d’Émile Zola (mort en 1902), domaine public. Édition numérisée citée séparément.',
  },
  3: { /* Les Misérables, édition Émile Testard (1890), lecture par sommaire */ },
}

export function getBookRights(book) {
  const content = bookContent[book.id]
  return {
    text: content?.rights
      ?? 'Droits réservés ou statut à vérifier. Aucun texte intégral ni extrait n’est reproduit sans licence documentée.',
    content,
    guide: bookGuides[book.id],
    readingSources: getReadingSources(book),   // Google Livres, Open Library
  }
}
```

**Noter, donner son avis, partager.** La fiche d’un livre affiche la note du lecteur sous le titre et
propose une section « Votre avis » : des étoiles (`StarRating`) et un texte facultatif, modifiables ou
supprimables. Le bouton « Partager » ouvre la feuille de partage du téléphone (`navigator.share`) et, sur
ordinateur, copie le lien dans le presse-papiers.

```js
// src/components/ShareButton.vue (extrait)
async function share() {
  const url = props.url || window.location.href
  if (navigator.share) {
    try {
      await navigator.share({ title: props.title, text: props.text, url })
      return
    } catch (error) {
      if (error?.name === 'AbortError') return // partage annulé par l'utilisateur
    }
  }
  await navigator.clipboard.writeText(url)
  announce('Lien copié dans le presse-papiers')   // message dans une zone role="status"
}
```

**Une lecture verticale.** Le lecteur tient en une seule colonne de 46 rem, centrée. Une barre collante
(sommaire, pourcentage lu, taille du texte) reste visible pendant le défilement. Le texte se lit de haut
en bas, puis un grand bouton « Chapitre suivant » ouvre le chapitre suivant et remonte à son début. La
position est reportée dans « Ma bibliothèque » à chaque changement de chapitre.

```js
// src/views/ReaderView.vue (extrait)
/** Reporte la position de lecture dans « Ma bibliothèque » (sans rétrograder un livre déjà terminé). */
function trackProgress(chapter) {
  if (!book.value || finished.value) return
  const index = chapters.value.findIndex((item) => item.page === chapter.page)
  if (index < 0) return
  library.setProgress(book.value.id, Math.max(1, Math.round((index / chapters.value.length) * 100)))
}
```

**Lire un texte distant en sécurité.** Le lecteur appelle l’API de Wikisource, puis analyse le HTML reçu
avec `DOMParser`, ce qui ne l’exécute pas. Il retire les éléments actifs et n’en garde que le **texte**
des paragraphes. Rien n’est injecté avec `v-html` : impossible d’exécuter un script venu de l’extérieur.

```js
// src/views/ReaderView.vue (extrait)
async function fetchWikisourcePage(pageName) {
  const params = new URLSearchParams({ action: 'parse', page: pageName, prop: 'text', format: 'json', origin: '*' })
  const response = await fetch(`https://fr.wikisource.org/w/api.php?${params}`)
  if (!response.ok) throw new Error(`Wikisource a répondu avec le statut ${response.status}.`)
  const html = (await response.json())?.parse?.text?.['*']
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const source = parsed.querySelector('.prp-pages-output') ?? parsed.querySelector('.mw-parser-output')
  source.querySelectorAll('script, style, noscript, iframe, svg').forEach((element) => element.remove())
  return source
}

function extractParagraphs(source) {
  return [...source.querySelectorAll('p')]
    .map((element) => element.textContent.replace(/\s+/g, ' ').trim())   // texte uniquement
    .filter(Boolean)
}
```

**Reprendre sa lecture.** Le chapitre courant est mémorisé (`biblio:reading-progress`). L’accueil propose
alors une carte « Votre lecture reprend ici ».

**Demande de retrait.** La modale demande seulement une date de retrait : aucune donnée personnelle n’est
collectée. Le bouton est désactivé quand le livre est emprunté, et la date ne peut pas être passée.

> Note pour la mise en production : la demande de retrait et le formulaire de contact sont validés et
> enregistrés côté navigateur. Pour qu’ils parviennent réellement à la bibliothèque, il faut les relier à un
> service (API de la bibliothèque ou service d’envoi de messages). L’interface n’a pas à changer : seules
> les fonctions `add()` du store `reservations` et `submit()` de `ContactView` appellent alors ce service.

### Étapes guidées

**Étape 1 ·** Ouvrir `/livres/2`, puis « Découvrir la lecture ».

Résultat attendu : *le sommaire de Germinal se charge ; la source Wikisource est indiquée.*

**Étape 2 ·** Ouvrir `/livres/7` (œuvre protégée).

Résultat attendu : *aucun extrait n’est reproduit ; un bloc « Consulter l’aperçu officiel » est proposé.*

---

## 10. Services externes

### Objectifs

- Appeler une API publique de façon robuste : délai, annulation, délai maximal, messages d’erreur.

### Notions clés

| Service | Utilisation | Composant / composable |
| --- | --- | --- |
| Open Library Search | Résultats complémentaires dans le catalogue (dès 3 lettres) | `useOpenLibrary`, `OpenLibraryResults` |
| Open Library Editions | Choix d’une édition et d’un ISBN valide | `useBookPreview`, `BookPreview` |
| Google Books Embedded Viewer | Aperçu officiel, selon les droits et le pays | `useBookPreview` |
| Wikisource API | Texte des œuvres du domaine public | `ReaderView` |

**Annuler une recherche obsolète.** Quand l’utilisateur tape vite, la réponse d’une ancienne requête
peut arriver après la nouvelle. `AbortController` annule la précédente ; une minuterie de 15 s évite
d’attendre indéfiniment.

```js
// src/composables/useOpenLibrary.js (extrait)
async function search(q) {
  controller?.abort()                       // annule la requête précédente
  controller = new AbortController()
  let timedOut = false
  const timeout = setTimeout(() => { timedOut = true; controller.abort() }, TIMEOUT_MS)
  loading.value = true
  error.value = null
  try {
    const url = `${API}?q=${encodeURIComponent(q)}&lang=fr&limit=${LIMIT}&fields=${FIELDS}`
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new Error('Erreur HTTP ' + res.status)
    results.value = (await res.json()).docs.map(toBook)
    loading.value = false
  } catch (e) {
    if (e.name === 'AbortError' && !timedOut) return   // remplacée par une recherche plus récente
    error.value = timedOut ? 'Open Library met trop de temps à répondre.' : 'Open Library est momentanément indisponible.'
    results.value = []
    loading.value = false
  } finally {
    clearTimeout(timeout)
  }
}
onScopeDispose(() => { clearTimeout(timer); controller?.abort() })
```

**Valider un ISBN** avant de l’envoyer à Google Livres évite des aperçus vides : la clé de contrôle des
ISBN-10 et ISBN-13 est vérifiée dans `useBookPreview.js` (`validIsbn`).

---

## 11. Responsive et images

### Objectifs

- Appliquer l’approche mobile-first.
- Afficher des couvertures **toujours entières**, quelle que soit la largeur.

### Notions clés

**Mobile-first.** Le style de base vise le plus petit écran ; les media queries `min-width` enrichissent
la mise en page. Les points de rupture suivent le contenu.

```css
/* src/components/BookList.vue */
.book-list { display: grid; gap: var(--space-4); grid-template-columns: 1fr; }
@media (min-width: 40em) { .book-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }  /* ≈ 640 px */
@media (min-width: 64em) { .book-list { grid-template-columns: repeat(4, minmax(0, 1fr)); } }  /* ≈ 1024 px */
.book-list--list { grid-template-columns: 1fr; }
@media (min-width: 64em) { .book-list--list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
```

`minmax(0, 1fr)` plutôt que `1fr` : une colonne peut alors rétrécir sous la largeur de son contenu, ce
qui évite les débordements horizontaux.

**Couvertures entières : le problème corrigé.** Auparavant, la couverture avait une hauteur en
pourcentage (`height: calc(100% - …)`) à l’intérieur d’une grille dont les lignes sont de taille
automatique. Un pourcentage ne peut pas se calculer par rapport à une hauteur qui dépend elle-même de
l’image : le navigateur l’ignorait. L’image prenait alors toute la largeur et **le bas de la couverture
était coupé** sur mobile.

La correction donne au cadre une **proportion fixe** et place l’image en position absolue à
l’intérieur. Les dimensions deviennent calculables, et `object-fit: contain` garantit une image entière,
sans déformation. `drop-shadow` dessine l’ombre autour des pixels visibles de la couverture, et non
autour de la boîte de l’image.

```css
/* src/components/BookCard.vue */
.book-card__art { position: relative; aspect-ratio: 4 / 5; max-height: 26rem; overflow: hidden;
  background: linear-gradient(145deg, var(--color-tint), var(--color-brand)); }
.book-card__cover { position: absolute; top: 2.75rem; left: var(--space-4);
  width: calc(100% - 2 * var(--space-4)); height: calc(100% - 2.75rem - var(--space-4));
  object-fit: contain; object-position: center; filter: drop-shadow(0 10px 18px rgba(0, 0, 0, .22)); }
```

**En-tête responsive.** La navigation est à plat : quatre liens (Accueil, Catalogue, Ma bibliothèque,
Infos pratiques), sans sous-menu. À partir de 52 em, ils sont tous visibles en permanence ; en dessous,
un bouton libellé « Menu » les affiche. Le lien de la page courante porte `aria-current="page"`. Le menu
se ferme après une navigation ou avec la touche Échap.

```js
// src/components/AppHeader.vue
const links = [
  { to: '/', label: 'Accueil', exact: true },
  { to: '/catalogue', label: 'Catalogue' },
  { to: '/ma-bibliotheque', label: 'Ma bibliothèque', badge: true },
  { to: '/contact', label: 'Infos pratiques' },
]
function isActive(link) {
  return link.exact ? route.path === link.to : route.path.startsWith(link.to)
}
watch(() => route.fullPath, () => { menuOpen.value = false })
```

> Un ancien menu déroulant « Services » s’ouvrait au survol puis se refermait au clic (les deux
> événements s’annulaient) : il a été supprimé au profit de liens directs.

**Zones tactiles.** Tous les boutons et liens d’action mesurent au moins 44 × 44 px.

### Étapes guidées

**Étape 1 ·** F12 > mode appareil (Ctrl+Maj+M). Tester `/catalogue` à 320, 375, 768, 1024 et 1440 px.

Résultat attendu : *aucun défilement horizontal ; chaque couverture est visible en entier.*

**Étape 2 ·** Tester sur un vrai téléphone.

```sh
npm run dev -- --host
```

Résultat attendu : *l’adresse « Network » s’ouvre sur le téléphone ; menu, catalogue et filtres
fonctionnent au toucher.*

---

## 12. Accessibilité

### Objectifs

- Vérifier que tout est utilisable au clavier et avec un lecteur d’écran.

### Liste des mesures en place

| Mesure | Mise en œuvre |
| --- | --- |
| Lien d’évitement | « Aller au contenu » en premier élément focusable (`App.vue`) |
| Focus visible | `:focus-visible` : contour de 3 px aux couleurs du thème |
| Landmarks | `header`, `nav` (étiquetés), `main`, `footer` |
| Titres hiérarchisés | Un seul `h1` par page ; titre « Résultats » masqué visuellement pour la structure |
| États annoncés | `aria-pressed` (favoris, puces, vue), `aria-expanded` (menus, filtres), `aria-current="page"` |
| Annonces dynamiques | `role="status"` : nombre de résultats, confirmations ; `aria-live` : carrousel |
| Modale | `role="dialog"`, `aria-modal`, focus initial, piège du focus, Échap, restitution du focus |
| Formulaires | `label` associé, `aria-invalid`, message d’erreur sous le champ |
| Mouvement | `prefers-reduced-motion` : transitions supprimées, carrousel sans défilement automatique |
| Contraste | Couleurs choisies pour un contraste AA, y compris en thème sombre |
| Texte alternatif | « Couverture de *titre* » sur chaque couverture |

```css
/* src/assets/base.css */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
```

### Étapes guidées

**Étape 1 ·** Parcourir le catalogue uniquement au clavier (Tab, Maj+Tab, Entrée, Espace, flèches).

Résultat attendu : *tous les contrôles sont atteignables, et le focus est toujours visible.*

**Étape 2 ·** Lancer Lighthouse > Accessibilité sur l’accueil et le catalogue.

Résultat attendu : *score ≥ 95 ; résultats consignés dans `REVUE.md`.*

---

## 13. Performance et PWA

### Objectifs

- Connaître les optimisations en place et savoir mesurer la performance.

### Leviers appliqués

| Levier | Où |
| --- | --- |
| Vues chargées à la demande | `router/index.js` (`() => import(...)`) |
| Couvertures WebP dimensionnées (`width` / `height`) | `public/covers/`, `BookCard.vue` |
| `loading="lazy"` sauf les deux premières cartes (`eager`) | `BookList.vue` |
| Polices hébergées avec l’application, sous-ensemble latin seulement (`unicode-range`) | `main.js`, `tokens.css` |
| Recherche temporisée | `useDebounce`, `useOpenLibrary` |
| Mesure LCP / INP / CLS | `reportWebVitals.js` (console, production) |
| Cache et hors ligne | `public/sw.js` |

**Le service worker** applique deux stratégies : *réseau d’abord* pour les pages (le contenu le plus
récent, avec le cache en secours hors ligne), et *cache d’abord* pour les fichiers statiques, dont le nom
contient une empreinte et qui ne changent donc jamais.

```js
// public/sw.js (extrait)
if (request.mode === 'navigate') {
  event.respondWith(
    fetch(request)
      .then((response) => { /* mise en cache de la page */ return response })
      .catch(async () => (await caches.match(request)) || caches.match('/')),
  )
  return
}
event.respondWith(caches.match(request).then((cached) => cached || fetch(request)))
```

### Étapes guidées

**Étape 1 ·** Construire et prévisualiser la version de production.

```sh
npm run build
npm run preview
```

Résultat attendu : *la taille de chaque fichier s’affiche ; le site est servi sur `http://localhost:4173`.*

**Étape 2 ·** Lighthouse en mode Mobile sur `http://localhost:4173`.

Résultat attendu : *Performance ≥ 90, Accessibilité ≥ 95, Bonnes pratiques ≥ 90, SEO ≥ 90.*

**Étape 3 ·** Sur le site en ligne, F12 > Console, naviguer puis interagir.

Résultat attendu : *des lignes `[Core Web Vitals] LCP: … (good)` apparaissent.*

---

## 14. Tests

### Objectifs

- Écrire des tests qui vérifient le comportement visible, et non les détails d’implémentation.

### Couverture actuelle

| Type | Outil | Fichiers | Tests | Ce qui est vérifié |
| --- | --- | --- | --- | --- |
| Unitaires | Vitest + Vue Test Utils | 12 | 44 | Cartes, modale, carrousel, stores (favoris, réservations, suivi de lecture), thème et palettes, catalogue (dont la cote), Open Library, aperçus, contact, droits |
| Navigateur | Playwright (Chromium) | 1 | 52 | 5 largeurs × 6 pages sans débordement, menu, palettes, couvertures, carrousel, modale, lecteur vertical et progression, note et avis, étagères, partage, tri, filtres, URL |

### Notions clés

**Test d’un composant :** on le monte, on agit comme un utilisateur, on vérifie ce qu’il affiche ou émet.

```js
// src/components/__tests__/BookCard.spec.js (extrait)
it('émet toggle-favorite au clic', async () => {
  const wrapper = mount(BookCard, { props: { book }, global: { stubs: { RouterLink: true } } })
  await wrapper.get('button').trigger('click')
  expect(wrapper.emitted('toggle-favorite')[0]).toEqual([1])
})
```

**Test d’un store :** une instance Pinia neuve et un stockage vide avant chaque test.

```js
// src/stores/__tests__/favorites.spec.js
beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})
it('ajoute puis retire un favori', () => {
  const store = useFavoritesStore()
  store.toggle(1)
  expect(store.has(1)).toBe(true)
  store.toggle(1)
  expect(store.has(1)).toBe(false)
})
```

**Test d’une fonction pure :** le plus simple et le plus rapide.

```js
// src/composables/__tests__/useCatalogue.spec.js (extrait)
it('classe les titres avec les accents à leur place', () => {
  expect(titles(sortBooks(books, 'title-asc'))).toEqual(
    ['Émile ou De l’éducation', 'Germinal', 'Le Petit Prince', 'Matilda', 'Sapiens'])
})
it('fait l’aller-retour sans perte et garde une URL courte', () => {
  const query = { q: 'hugo', category: 'Roman', dispo: 'available', tri: 'year-desc', vue: 'liste', page: '2' }
  expect(criteriaToQuery(criteriaFromQuery(query))).toEqual(query)
  expect(criteriaToQuery(criteriaFromQuery({}))).toEqual({})
})
```

**Test navigateur :** Playwright construit le site, le sert sur le port 4173 et pilote Chromium.

```js
// playwright.config.js
export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:4173' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium' } }],
})
```

```js
// e2e/responsive.spec.js (extraits)
for (const width of [320, 375, 768, 1440]) {
  test(`les couvertures du catalogue sont entières à ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/catalogue')
    const results = await page.locator('.book-card__cover').evaluateAll((images) => images.map((image) => {
      const frame = image.closest('.book-card__art').getBoundingClientRect()
      const box = image.getBoundingClientRect()
      return box.top >= frame.top && box.bottom <= frame.bottom + 0.5
        && getComputedStyle(image).objectFit === 'contain'
    }))
    expect(results.every(Boolean)).toBe(true)
  })
}

test('le catalogue trie, filtre et conserve les critères dans l’URL', async ({ page }) => {
  await page.goto('/catalogue')
  await page.getByLabel('Trier par').selectOption('year-desc')
  await expect(page).toHaveURL(/tri=year-desc/)
  await page.getByRole('button', { name: /^Roman/ }).click()
  await page.reload()                                          // le lien est partageable
  await expect(page.getByLabel('Trier par')).toHaveValue('year-desc')
})
```

Les sélecteurs privilégient les **rôles et libellés accessibles** (`getByRole`, `getByLabel`) : si un
test ne trouve pas un bouton par son nom, un lecteur d’écran ne le trouvera pas non plus.

### Étapes guidées

**Étape 1 ·** Lancer les tests unitaires.

```sh
npm run test:unit -- --run
```

Résultat attendu : *`Test Files 12 passed` · `Tests 44 passed`.*

**Étape 2 ·** Lancer les tests navigateur puis ouvrir le rapport.

```sh
npm run test:e2e -- --project=chromium
npx playwright show-report
```

Résultat attendu : *`52 passed` ; le rapport HTML détaille chaque test.*

---

## 15. Intégration et déploiement

### Objectifs

- Comprendre la chaîne qui va d’un `git push` au site en ligne.

### Notions clés

```text
git push origin main
   ├─► GitHub Actions (.github/workflows/ci.yml)
   │      npm ci → tests unitaires → installation de Chromium → tests Playwright
   └─► Vercel (intégration GitHub)
          npm run build → dist/ → https://biblio-plus-one.vercel.app
```

```yaml
# .github/workflows/ci.yml
name: CI
on:
  push: { branches: [main] }
  pull_request: { branches: [main] }
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run test:unit -- --run
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e -- --project=chromium
```

**Fallback SPA.** L’URL `/livres/3` n’existe pas comme fichier sur le serveur : sans règle, un
rechargement afficherait une erreur 404. On renvoie donc toutes les URL vers `index.html`, puis Vue
Router affiche la bonne page.

```json
// vercel.json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

```text
# public/_redirects (Netlify)
/*    /index.html   200
```

### Étapes guidées

**Étape 1 ·** Valider localement avant de pousser.

```sh
npm run test:unit -- --run
npm run test:e2e -- --project=chromium
npm run lint
npm run build
```

Résultat attendu : *tout est vert.*

**Étape 2 ·** Publier.

```sh
git add .
git commit -m "feat: description du changement"
git push origin main
```

Résultat attendu : *l’onglet Actions de GitHub affiche une coche verte ; environ une minute plus tard,
Vercel a publié la nouvelle version.*

**Étape 3 ·** Contrôler la production en accès direct : `/`, `/catalogue?tri=year-desc`, `/livres/3`,
`/lire/2`, `/ma-bibliotheque`, sur ordinateur et sur téléphone.

Résultat attendu : *toutes les pages s’affichent, y compris après actualisation.*

---

## 16. Procédures courantes

### Ajouter un livre

1. Ajouter une entrée complète dans `public/data/books.json` (identifiant unique, titre, auteur,
   catégorie, année, disponibilité, couverture, résumé ; pour un documentaire, l’indice Dewey `dewey`).
2. Déposer la couverture autorisée en **WebP** dans `public/covers/` (squoosh.app pour convertir).
3. Ajouter un guide de lecture original dans `bookGuides` (`src/data/bookContent.js`).
4. N’ajouter un extrait ou un lecteur intégral (`bookContent`) qu’après vérification du domaine public.
5. Lancer les tests : le test « chaque livre du catalogue ouvre une fiche » vérifie automatiquement la
   nouvelle fiche.

Résultat attendu : *le livre apparaît dans le catalogue, dans le bon tri, avec le bon compteur de
catégorie.*

### Ajouter une page

```js
// 1. src/views/AgendaView.vue  2. src/router/index.js
{ path: '/agenda', name: 'agenda', meta: { title: 'Agenda' },
  component: () => import('@/views/AgendaView.vue') },
// 3. lien dans AppHeader.vue ; 4. ajouter '/agenda' à la liste « pages » de e2e/responsive.spec.js
```

### Ajouter une option de tri

```js
// src/composables/useCatalogue.js
export const SORT_OPTIONS = [
  // …
  { value: 'title-length', label: 'Titres courts en premier' },
]
const comparators = {
  // …
  'title-length': (a, b) => a.title.length - b.title.length || collator.compare(a.title, b.title),
}
```

La liste déroulante, l’URL (`?tri=title-length`) et la validation des paramètres en tiennent compte
automatiquement. Il reste à ajouter un test dans `useCatalogue.spec.js`.

### Régénérer ce guide en PDF

```sh
npm run docs:pdf
```

Résultat attendu : *`docs/guide-plateforme.pdf` est recréé, avec la pagination « Page X sur Y ».*

---

## 17. Dépannage

| Symptôme | Cause | Solution |
| --- | --- | --- |
| `Executable doesn't exist … chrome-headless-shell` | Playwright cherche le navigateur « headless shell », qui n’est pas installé | Le projet utilise le Chromium complet (`channel: 'chromium'`) : `npx playwright install chromium` |
| `ENOSPC` pendant l’installation de Playwright | Disque système plein | Libérer de l’espace, ou `$env:PLAYWRIGHT_BROWSERS_PATH = 'E:\ms-playwright'` avant l’installation |
| Page blanche ou 404 sur `/catalogue` après actualisation | Fallback SPA absent | Vérifier `vercel.json` (Vercel) ou `public/_redirects` (Netlify) |
| L’ancienne version s’affiche après un déploiement | Service worker en cache | F12 > Application > Service workers > *Update*, ou rechargement forcé |
| `Port 4173 is in use` | Une prévisualisation tourne déjà | `reuseExistingServer: true` la réutilise ; sinon fermer l’ancien terminal |
| Avertissement `CRLF will be replaced by LF` | Fins de ligne Windows | Sans conséquence : `.gitattributes` normalise en LF |
| Test Playwright qui lit d’anciennes cartes | L’animation de `TransitionGroup` garde un instant les cartes sortantes | Utiliser `expect.poll(...)` ou une assertion qui attend (`toHaveText`) |
| Open Library « trop de temps à répondre » | API lente | Bouton « Réessayer » ; le catalogue local reste utilisable |

---

## 18. Critères de validation

### Livrables

- Site responsive déployé : https://biblio-plus-one.vercel.app
- Code source sur GitHub, branche `main`, CI verte.
- Tests unitaires et navigateur passants, rapport `TESTS.md`.
- Audit d’accessibilité et revue de code : `REVUE.md`.
- Ce guide (`docs/guide-plateforme.md` et `.pdf`).

### Liste de contrôle

- [ ] Aucun défilement horizontal de 320 à 1440 px.
- [ ] Les couvertures sont entières à toutes les largeurs.
- [ ] Les contrôles du carrousel (dont Pause) ne se chevauchent pas de 320 à 768 px.
- [ ] Le menu burger, les filtres et la modale sont utilisables au clavier et au toucher.
- [ ] Le menu et la modale se ferment avec Échap ; le focus est géré à l’ouverture et à la fermeture.
- [ ] La recherche est temporisée et insensible aux accents ; les critères du catalogue sont dans l’URL.
- [ ] Les favoris, les étagères, les notes et les avis survivent à un rechargement.
- [ ] La lecture se fait en une colonne verticale et la progression apparaît dans « Ma bibliothèque ».
- [ ] Aucune donnée personnelle n’est conservée par la demande de retrait.
- [ ] Aucun texte protégé n’est reproduit ; chaque extrait cite sa source.
- [ ] `npm run test:unit -- --run` et `npm run test:e2e -- --project=chromium` passent.
- [ ] Une URL profonde (`/livres/3`) s’affiche en accès direct en production.
- [ ] Lighthouse : Performance ≥ 90, Accessibilité ≥ 95.

### Pour aller plus loin

- Relier la demande de retrait à un véritable service de la bibliothèque (API sécurisée, consentement).
- Ajouter une recherche plein texte côté serveur lorsque le catalogue dépassera quelques centaines de titres.
- Mesurer les Core Web Vitals réels avec PageSpeed Insights une fois le trafic suffisant.
