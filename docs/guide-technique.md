# Guide technique de la plateforme Biblio+

Ce guide décrit l’architecture, les fonctionnalités, les commandes de développement, les tests et la
publication de Biblio+. Il complète le cadrage produit et sert de support pour faire évoluer ou présenter
la plateforme.

## 1. Présentation

Biblio+ est une application web de découverte et de lecture construite avec Vue 3 et Vite. Elle contient
un catalogue local de 13 livres, des fiches de lecture, des favoris, une page de lecture, un carrousel de
coups de cœur, des aperçus externes autorisés et un parcours mobile-first.

### Technologies

| Domaine | Outil | Rôle |
| --- | --- | --- |
| Interface | Vue 3, Composition API, `<script setup>` | Composants et pages réactifs |
| Build et développement | Vite | Serveur local et compilation de production |
| Navigation | Vue Router | URLs de pages et chargement différé |
| État partagé | Pinia | Favoris et demandes locales |
| Styles | CSS, propriétés personnalisées | Thèmes, palettes et adaptation aux écrans |
| Sources de livres | Open Library, Google Books, Wikisource | Notices, aperçus et textes du domaine public |
| Tests | Vitest, Vue Test Utils, Playwright | Comportements isolés et parcours navigateur |
| Livraison | GitHub Actions, Vercel | CI sur `main` et hébergement de la SPA |
| Mesures | `web-vitals` | LCP, INP et CLS côté navigateur |

## 2. Structure du projet

```text
biblio-plus/
├── .github/
│   └── workflows/
│       └── ci.yml                 # tests automatisés sur push et pull request
├── docs/
│   ├── cadrage-et-backlog.md      # contexte, besoins et priorités produit
│   ├── maquettes/                 # maquettes SVG
│   └── guide-technique.md         # ce guide
├── e2e/
│   └── responsive.spec.js         # tests Chromium sur les parcours et largeurs
├── public/
│   ├── covers/                    # couvertures locales au format WebP
│   ├── data/
│   │   └── books.json             # catalogue local
│   ├── icons/                     # icônes de l’application
│   ├── manifest.webmanifest       # métadonnées PWA
│   ├── sw.js                      # cache hors ligne de l’application
│   ├── robots.txt
│   └── _redirects                 # règle historique pour hébergeur statique
├── src/
│   ├── assets/
│   │   ├── base.css               # styles globaux, focus et motion réduite
│   │   └── tokens.css             # couleurs, espacements, typographie et thèmes
│   ├── components/                # composants réutilisables et histoires Storybook
│   ├── composables/               # accès réutilisable aux données et préférences
│   ├── data/
│   │   └── bookContent.js          # guides, droits, extraits et sources
│   ├── router/
│   │   └── index.js                # routes Vue Router
│   ├── stores/                     # stores Pinia et leurs tests
│   ├── views/                      # pages de l’application et tests de vues
│   ├── App.vue                     # enveloppe commune, en-tête et pied de page
│   ├── main.js                     # bootstrap Vue, Pinia, PWA et Web Vitals
│   └── reportWebVitals.js          # collecte locale des métriques
├── index.html
├── package.json
├── playwright.config.js
└── vercel.json                     # fallback SPA pour les routes directes
```

### Composants principaux

- `AppHeader.vue`, `NavDropdown.vue`, `ThemeToggle.vue` : navigation, menu tactile/clavier et choix de
  thème.
- `BookCard.vue`, `BookList.vue`, `BookCarousel.vue` : couverture, statut, favoris et carrousel.
- `BaseCard.vue`, `BaseButton.vue`, `BaseModal.vue` : briques d’interface génériques et accessibles.
- `BookPreview.vue`, `OpenLibraryResults.vue` : notices et aperçus provenant de services externes.
- `HomeView.vue`, `CatalogueView.vue`, `BookView.vue`, `ReaderView.vue` : principales pages métier.

## 3. Démarrage local

Prérequis : Node.js conforme à `package.json` et npm.

```sh
npm ci
npm run dev
```

Vite affiche l’adresse locale, normalement `http://localhost:5173`. La commande de développement ne
publie pas les changements sur le site en production.

Commandes courantes :

```sh
npm run build                         # construit dist/
npm run preview                       # sert la version construite
npm run test:unit -- --run            # tests unitaires Vitest
npx playwright install chromium       # installation initiale du navigateur de test
npm run test:e2e -- --project=chromium
npx eslint src/components src/views src/data src/stores e2e
```

## 4. Initialisation et navigation

`src/main.js` charge les tokens et styles globaux, crée l’application Vue, puis active Pinia et Vue Router.
En production, il enregistre également le service worker et démarre les mesures Web Vitals.

`src/router/index.js` déclare les routes :

| URL | Vue | Fonction |
| --- | --- | --- |
| `/` | `HomeView.vue` | Accueil, recherche, sélection et carrousel |
| `/catalogue` | `CatalogueView.vue` | Recherche, filtres, tri et pagination |
| `/livres/:id` | `BookView.vue` | Fiche, guide, droits, sources et demande locale |
| `/lire/:id` | `ReaderView.vue` | Lecture et aperçus légaux |
| `/favoris` | `FavoritesView.vue` | Livres enregistrés par le lecteur |
| `/droits-et-sources` | `RightsView.vue` | Transparence sur les sources et droits |
| `/contact` | `ContactView.vue` | Validation locale du formulaire |
| autres | `NotFoundView.vue` | Page introuvable utile et retour au catalogue |

Les pages secondaires sont importées à la demande. Le garde du routeur actualise le titre de l’onglet.
`vercel.json` renvoie les URLs directes à `index.html`, nécessaire à une SPA avec historique navigateur.

## 5. Données et gestion de l’état

### Catalogue

`public/data/books.json` contient les 13 entrées affichées. Chaque entrée suit une forme similaire à :

```json
{
  "id": 1,
  "title": "Le Petit Prince",
  "author": "Antoine de Saint-Exupéry",
  "category": "Roman",
  "year": 1943,
  "available": true,
  "cover": "/covers/petit-prince.webp",
  "summary": "Un aviateur échoué dans le désert rencontre un petit prince."
}
```

`useBooks.js` charge ce fichier avec `fetch`, expose `books`, `loading` et `error`, puis permet à chaque
vue d’afficher un état de chargement, une erreur avec reprise, ou les données.

### Favoris et demandes de retrait

- `useFavoritesStore` conserve une liste d’identifiants dans `localStorage` sous `biblio:favorites`.
- `useReservationsStore` stocke uniquement l’identifiant du livre, la date de retrait et l’horodatage.
- Le catalogue n’est connecté à aucun inventaire de bibliothèque : les statuts sont indicatifs.
- Les demandes locales ne sont pas envoyées et ne constituent pas une réservation réelle. Le formulaire
  de retrait n’enregistre aucune coordonnée personnelle.
- Le formulaire de contact valide les champs, mais indique honnêtement qu’aucun service d’envoi n’est
  configuré.

Exemple d’action Pinia :

```js
function toggle(id) {
  ids.value = ids.value.includes(id)
    ? ids.value.filter((savedId) => savedId !== id)
    : [...ids.value, id]
  persist()
}
```

## 6. Design, palettes et accessibilité

`src/assets/tokens.css` centralise les couleurs et les dimensions. Le thème Forêt est le choix courant.
La palette historique Rose & Lavande est aussi proposée, et chaque palette fonctionne en clair ou en
sombre.

Extrait des variables originales :

```css
:root[data-palette="rose"] {
  --color-bg: #fbeaf0;
  --color-brand: #f5d5e0;
  --color-primary: #4a3b75;
  --color-lavender: #ab9fc9;
  --color-tint: #ece7f6;
  --color-accent: #eb9392;
  --color-text: #2b1d3a;
}
```

`useTheme.js` mémorise séparément le mode (`light`/`dark`) et la palette (`forest`/`rose`) dans le
navigateur. Le bouton du composant `ThemeToggle.vue` permet de changer les deux sans perdre l’autre choix.

Autres conventions d’accessibilité :

- lien d’évitement vers le contenu principal, libellés de champs et textes alternatifs des couvertures ;
- focus clavier visible et zones tactiles d’au moins 44 px ;
- menu Services avec `aria-expanded` et fermeture clavier ;
- modale de retrait avec focus trap, restitution du focus et fermeture par Échap ;
- carrousel contrôlable au clavier et par boutons, avec pause du défilement automatique ;
- préférences `prefers-reduced-motion` respectées par les transitions et le carrousel.

## 7. Mise en page responsive et images

Les styles sont mobiles d’abord. `BookList.vue` passe d’une colonne à deux puis quatre colonnes selon
l’espace disponible. Les tests vérifient 320, 375, 768, 1024 et 1440 px.

Les couvertures sont locales et en WebP. Les images du catalogue ont des dimensions HTML déclarées,
les premières images visibles sont chargées sans délai, et les suivantes utilisent le chargement différé.
La carte conserve l’image entière, sans rogner le texte de la couverture :

```css
.book-card__cover {
  height: calc(100% - var(--space-4));
  max-width: 82%;
  aspect-ratio: 2 / 3;
  object-fit: contain;
  object-position: center;
}
```

Sur petit écran, les commandes du carrousel passent sur deux rangées : les flèches et l’indicateur restent
compacts, et le bouton Pause/lecture automatique occupe une rangée complète plutôt que d’être coupé :

```css
@media (max-width: 42rem) {
  .carousel__controls {
    display: grid;
    grid-template-columns: 44px 44px minmax(0, 1fr);
  }
  .carousel__autoplay {
    grid-column: 1 / -1;
    width: 100%;
    min-height: 44px;
    margin-left: 0;
  }
}
```

Pour contrôler une image manquante : vérifier son chemin `cover` dans `books.json`, puis l’existence du
fichier dans `public/covers/`. Les URLs `/covers/...` sont servies depuis `public/`.

## 8. Recherche, carrousel et favoris

- La recherche locale filtre le catalogue par titre et auteur.
- `useDebounce.js` retarde les requêtes fréquentes vers Open Library.
- Le tri, les filtres par genre et la pagination sont gérés dans `CatalogueView.vue`.
- Open Library est une source complémentaire ; ses résultats restent distincts du catalogue local.
- Le carrousel de l’accueil avance selon un intervalle configurable. Survol, focus clavier, pause manuelle
  et mouvement réduit suspendent l’autoplay.
- Les cartes émettent `toggle-favorite` ; le store Pinia met à jour le compteur et la page Favoris.

## 9. Fiches, lecteur et droits d’auteur

`bookContent.js` fournit des guides éditoriaux originaux pour les livres du catalogue. Les textes intégrés
à la plateforme sont réservés aux œuvres du domaine public :

- *Germinal* est chargé depuis Wikisource avec ses parties et chapitres ;
- *Les Misérables* utilise un sommaire de chapitres Wikisource, puis charge le chapitre choisi à la demande.

Lors de la vérification en ligne, le sommaire contenait 40 chapitres pour *Germinal* et 363 liens uniques
pour *Les Misérables*. Le lecteur mémorise localement le chapitre courant, offre précédent/suivant et
permet d’agrandir ou de réduire le texte.

Pour les autres œuvres protégées, Biblio+ n’intègre pas de texte complet sans licence. Les fiches donnent
accès aux aperçus Google Books/Open Library, si l’édition, le pays et les droits le permettent. Les
références d’édition, les liens sources et l’état des droits sont visibles dans l’interface.

Le HTML Wikisource est traité comme une donnée non fiable : le lecteur le parse pour en extraire le texte
et l’affiche par interpolation Vue. Il n’utilise pas `v-html` pour injecter le HTML distant.

## 10. Tests et chaîne d’intégration

### Tests unitaires

Vitest et Vue Test Utils couvrent notamment les cartes, le carrousel, les modales, les composables de
sources externes, les vues et les stores.

```sh
npm run test:unit -- --run
```

### Tests navigateur

Playwright utilise Chromium et vérifie l’absence de débordement horizontal sur les pages clés à cinq
largeurs. Les parcours spécifiques couvrent le menu mobile, la modale, les demandes locales sans
coordonnées, les couvertures, le bouton Pause, les palettes, les extraits légaux et les sources.

```sh
npx playwright install chromium
npm run test:e2e -- --project=chromium
```

La configuration construit la version de production et sert `dist/` sur le port 4173 pour les tests.
GitHub Actions lance Vitest et Playwright lors des pushes et pull requests sur `main`.

### Validation de cette livraison

| Vérification | Résultat |
| --- | --- |
| `npm run build` | Réussi |
| `npm run test:unit -- --run` | Réussi : 10 fichiers, 22 tests |
| ESLint ciblé | Réussi |
| `npm run test:e2e -- --project=chromium` | Réussi : 39 tests (5 largeurs × 6 pages, menu, thèmes, couvertures, carrousel, modale, lecteur, fiches) |
| Revue manuelle responsive | Captures 375 px et 1440 px de l’accueil, du catalogue et d’une fiche contrôlées |

## 11. Build et publication

```sh
npm run build
npm run preview
```

La version en ligne est [biblio-plus-one.vercel.app](https://biblio-plus-one.vercel.app). Le projet Vercel
est connecté au dépôt GitHub : après vérification locale, le push sur `main` déclenche le déploiement.
Contrôler l’état du déploiement Vercel puis ouvrir `/`, `/catalogue` et une fiche livre directement pour
valider aussi le fallback SPA.

## 12. Procédure pour ajouter un livre

1. Ajouter une entrée complète dans `public/data/books.json` avec identifiant unique, chemin de couverture
   valide, résumé, catégorie, année et disponibilité clairement présentée comme indicative.
2. Ajouter la couverture autorisée dans `public/covers/` au format WebP et garder un texte alternatif
   pertinent.
3. Ajouter un guide original dans `bookGuides` de `src/data/bookContent.js`.
4. N’ajouter un extrait ou un lecteur intégral qu’après vérification du domaine public ou obtention d’une
   licence explicite. Pour un livre protégé, fournir seulement les liens d’aperçus autorisés.
5. Tester la fiche, le lecteur, les droits et l’affichage responsive avec les commandes de la section 10.
