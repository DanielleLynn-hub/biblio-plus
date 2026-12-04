# Biblio+

Plateforme de lecture Biblio+ (Vue 3 + Vite) : catalogue, recherche, favoris, fiches et lecture.

- Site en production : [Biblio+ sur Vercel](https://biblio-plus-one.vercel.app)
- Dépôt : https://github.com/DanielleLynn-hub/biblio-plus
- Cadrage et backlog : [docs/cadrage-et-backlog.md](docs/cadrage-et-backlog.md)
- Audit et revue de code : [REVUE.md](REVUE.md)
- **Guide de la plateforme** (architecture, code, tests, déploiement, structure) : [docs/guide-plateforme.md](docs/guide-plateforme.md) · [version PDF](docs/guide-plateforme.pdf)

## Fonctionnalités

- Accueil centré sur la recherche, œuvre à lire en ligne, sélection des bibliothécaires et catégories.
- Cote de rangement de chaque ouvrage (Dewey pour les documentaires, R / JR + auteur pour la fiction), consultable et recherchable.
- Catalogue professionnel : recherche insensible aux accents, 7 tris (pertinence, titre A→Z / Z→A, auteur par nom, parution récente / ancienne, disponibles d’abord), catégories avec compteurs, filtres disponibilité et époque, filtres actifs supprimables, vue grille / liste, pagination numérotée ; tous les critères sont conservés dans l’URL (lien partageable).
- Couvertures toujours affichées en entier, de 320 à 1440 px.
- Fiche détaillée d'un livre (`/livres/:id`), page 404, formulaire de contact accessible et validé.
- Fiche livre avec aperçu officiel Google Livres lorsqu’il est disponible, choix d’édition/ISBN et notice Open Library ; l’accès dépend des droits, du pays et de la disponibilité de l’API.
- Guides de lecture originaux pour les livres du catalogue ; lecture chapitre par chapitre de *Germinal* et *Les Misérables*, œuvres du domaine public chargées depuis Wikisource.
- Les œuvres protégées ne sont pas copiées : leurs fiches proposent des aperçus et catalogues officiels selon les droits disponibles.
- Page de lecture dédiée (`/lire/:id`) avec sommaire, progression locale, réglage de taille de texte et sources officielles.
- Page de crédits et de sources (`/droits-et-sources`) ; les textes protégés ne sont pas reproduits sans licence documentée.
- Favoris et demandes de retrait locales gérés avec Pinia et persistés dans `localStorage`.
- Demande de retrait : seuls le livre et la date sont conservés, jamais de coordonnées personnelles. Le raccordement à un service de la bibliothèque est décrit dans le guide (chapitre 9).
- Carrousel accessible et adapté au mobile, recherche temporisée et modale de retrait locale.
- Navigation à plat (Accueil, Catalogue, Ma bibliothèque, Infos pratiques), toujours visible dès 52 em ; bouton « Menu » en dessous, fermé après navigation ou avec Échap.
- Accueil inspiré d'une librairie, d'une appli de lecture et d'une médiathèque : reprise de la lecture en cours, rayons de couvertures qui défilent, rendez-vous et infos pratiques ; bandeau d'horaires (ouvert / fermé en ce moment) sur toutes les pages.
- Typographie Literata (titres, livres) et Public Sans (interface), hébergées avec l'application.
- Installation PWA avec manifeste et cache hors ligne de l’application.
- Mesure locale des Core Web Vitals (LCP, INP, CLS) dans la console du navigateur en production.
- Trois palettes au choix (Forêt par défaut, Classique, Rose), chacune en clair ou sombre ; le choix est mémorisé.
- Ma bibliothèque (`/ma-bibliotheque`) : étagères En cours / À lire / Lus / Favoris / Mes avis, objectif annuel, livres terminés par mois.
- Fiches : note en étoiles, avis modifiable, partage (natif ou copie du lien), choix de l’étagère.
- Lecture verticale en une colonne, progression enregistrée automatiquement.
- Recherche complémentaire dans l'API publique [Open Library](https://openlibrary.org/dev/docs/api/search) depuis le catalogue (dès 3 lettres).
- États de chargement (squelette), d'erreur (avec « Réessayer ») et de résultat vide.
- Titre de l'onglet mis à jour à chaque page, pages chargées à la demande (lazy loading).

## Installation et commandes

```sh
npm install
npm run dev              # serveur de développement : http://localhost:5173
npm run build            # version de production dans dist/
npm run preview          # prévisualiser la version de production
npm run test:unit -- --run # tests unitaires (Vitest)
npm run test:e2e -- --project=chromium # tests navigateur (Playwright)
npm run lint             # ESLint + Oxlint
npm run storybook        # documentation des composants : http://localhost:6006
npm run build:deploy     # site + Storybook (dist/storybook)
npm run docs:pdf         # régénère docs/guide-plateforme.pdf
```

### Tests et validation

Installer Chromium une première fois :

```sh
npx playwright install chromium
```

Commandes de validation :

```sh
npm run test:unit -- --run
npm run test:e2e -- --project=chromium
npm run build
npx eslint src/components src/views src/data src/stores e2e
```

Les tests responsive couvrent les largeurs 320, 375, 768, 1024 et 1440 px, les images de couverture,
le carrousel, les thèmes, la navigation et la lecture. GitHub Actions exécute les tests unitaires et Playwright
sur les pushes et pull requests de `main`.

## Structure

```
src/
  assets/       tokens.css (thèmes et palettes) et base.css (styles globaux)
  components/   composants réutilisables (+ fichiers .stories.js)
  composables/  useBooks, useCatalogue (recherche, filtres, tri), useDebounce, useFavorites, useTheme, useOpenLibrary, useBookPreview
  router/       routes et garde de navigation
  stores/       état Pinia : favoris et demandes de retrait locales
  data/         guides de lecture, extraits publics, droits et sources
  views/        pages : Accueil, Catalogue, Livre, Lecture, Favoris, Contact, Droits, 404
public/
  data/books.json   catalogue de la bibliothèque (13 livres)
  covers/           couvertures
e2e/                tests navigateur responsives
docs/               cadrage, maquettes, guide de la plateforme (.md et .pdf)
scripts/            build-guide-pdf.mjs (npm run docs:pdf)
```

## Storybook : documentation des composants

[Storybook](https://storybook.js.org/) est un catalogue visuel des composants, séparé du site : il permet de voir chaque composant isolé, dans tous ses états, sans naviguer dans l'application. Le Storybook se lance localement avec la commande ci-dessous ; sa publication doit être configurée séparément du site principal si elle est souhaitée.

```sh
npm run storybook        # lance Storybook sur http://localhost:6006
npm run build-storybook  # version statique dans storybook-static/ (ignorée par git)
```

Composants documentés : `BaseButton`, `BaseCard`, `BookCard`, `BookList`, `BookListSkeleton`, `SearchBar`.

- Chaque composant a ses variantes (par exemple livre disponible, emprunté, en favori).
- Le panneau « Controls » modifie les propriétés en direct ; l'onglet « Docs » liste automatiquement les propriétés, leurs types et valeurs par défaut.
- Le sélecteur « Thème » de la barre d'outils bascule entre thème clair et sombre.
- La configuration est dans `.storybook/` ; les histoires sont les fichiers `src/components/*.stories.js`. Un routeur factice y est installé pour les liens internes.

## Accessibilité

Résultats des audits (Lighthouse mobile, axe DevTools) et corrections réalisées : voir [REVUE.md](REVUE.md).

## Déploiement

### Déployer sur Vercel

1. Connecter le dépôt GitHub `DanielleLynn-hub/biblio-plus` dans Vercel et choisir la branche `main`.
2. Sélectionner le framework **Vite**, la commande de build `npm run build:deploy` et le dossier de sortie `dist`.
3. Utiliser une version de Node compatible avec `package.json` (22.18+ ou 24.12+).
4. Lancer le déploiement. Le fichier `vercel.json` permet aussi aux URL Vue Router (`/catalogue`, `/livres/3`, etc.) de fonctionner après actualisation.
5. Vérifier la page d’accueil et les routes Vue Router après le déploiement ; le lien de production indiqué en tête de ce README pointe vers Vercel.

Une fois l'intégration GitHub activée, Vercel construit automatiquement chaque push sur `main`. Le fichier `vercel.json` redirige les routes Vue Router vers `index.html`.

La PWA se teste sur la version de production (`npm run build`, puis `npm run preview`) ou sur le site HTTPS. La première visite met en cache l’application ; les pages déjà chargées restent disponibles hors ligne. Les tests unitaires et Playwright sont aussi lancés par GitHub Actions lors d’un push ou d’une pull request sur `main` (`.github/workflows/ci.yml`).

En production, ouvrir les outils de développement > Console, naviguer sur plusieurs pages puis interagir avec le site : les mesures LCP, INP et CLS et leur appréciation (`good`, `needs-improvement`, `poor`) s’y affichent. Pour une mesure agrégée d’utilisateurs réels, utiliser PageSpeed Insights/CrUX lorsque le site dispose de données suffisantes ; les mesures de console sont locales à la visite et ne sont pas envoyées à un service tiers.
