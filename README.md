# Biblio+

Site de la bibliothèque municipale Biblio+ (Vue 3 + Vite) : catalogue, recherche, favoris, fiche livre et formulaire de contact.

- Site actuel (Netlify, avant migration) : https://biblio-plus-zjol.netlify.app
- Dépôt : https://github.com/DanielleLynn-hub/biblio-plus
- Storybook actuel (Netlify, avant migration) : https://biblio-plus-zjol.netlify.app/storybook/
- Cadrage et backlog : [docs/cadrage-et-backlog.md](docs/cadrage-et-backlog.md)
- Audit et revue de code : [REVUE.md](REVUE.md)

## Fonctionnalités

- Accueil avec recherche et « coups de cœur », catalogue avec recherche, filtre par catégorie, tri et pagination.
- Fiche détaillée d'un livre (`/livres/:id`), page 404, formulaire de contact validé et accessible.
- Fiche livre avec aperçu officiel Google Livres lorsqu’il est disponible, choix d’édition/ISBN et notice Open Library ; l’accès dépend des droits, du pays et de la disponibilité de l’API.
- Extraits du domaine public sourcés avec repères d’édition ; les œuvres protégées ne sont pas copiées et renvoient vers les aperçus et catalogues officiels.
- Page de lecture dédiée (`/lire/:id`) avec pagination liée à l’édition et des liens officiels de repli.
- Page de crédits et de sources (`/droits-et-sources`) ; les textes protégés ne sont pas reproduits sans licence documentée.
- Favoris conservés dans le navigateur, avec compteur dans le menu (`/favoris`).
- Favoris et réservations gérés avec Pinia et persistés dans `localStorage`.
- Carrousel accessible, menu Services clavier/tactile, recherche temporisée et modale de réservation.
- Interface mobile-first avec menu burger et grille responsive de 1, 2 ou 4 colonnes.
- Installation PWA avec manifeste et cache hors ligne de l’application.
- Mesure locale des Core Web Vitals (LCP, INP, CLS) dans la console du navigateur en production.
- Thème clair / sombre au choix de l'utilisateur (bouton dans l'en-tête, choix mémorisé ; par défaut, celui du navigateur).
- Recherche complémentaire dans l'API publique [Open Library](https://openlibrary.org/dev/docs/api/search) depuis le catalogue (dès 3 lettres).
- États de chargement (squelette), d'erreur (avec « Réessayer ») et de résultat vide.
- Titre de l'onglet mis à jour à chaque page, pages chargées à la demande (lazy loading).

## Installation et commandes

```sh
npm install
npm run dev              # serveur de développement : http://localhost:5173
npm run build            # version de production dans dist/
npm run preview          # prévisualiser la version de production
npm run test:unit        # tests unitaires (Vitest)
npm run test:e2e         # tests responsive (Playwright ; Chromium requis)
npm run lint             # ESLint + Oxlint
npm run storybook        # documentation des composants : http://localhost:6006
npm run build:deploy     # site + Storybook (dist/storybook), utilisé pour le déploiement
npm run build:netlify    # alias conservé pour l'ancien déploiement Netlify
```

## Structure

```
src/
  assets/       tokens.css (design tokens, thèmes) et base.css (remise à zéro, utilitaires)
  components/   composants réutilisables (+ fichiers .stories.js)
  composables/  useBooks, useFavorites, useTheme, useOpenLibrary, useBookPreview
  router/       routes et garde de navigation
  views/        pages : Home, Catalogue, Book, Favorites, Contact, NotFound
public/
  data/books.json   catalogue de la bibliothèque (13 livres)
  covers/           couvertures
```

## Storybook : documentation des composants

[Storybook](https://storybook.js.org/) est un catalogue visuel des composants, séparé du site : il permet de voir chaque composant isolé, dans tous ses états, sans naviguer dans l'application. Le déploiement actuel est sur Netlify : https://biblio-plus-zjol.netlify.app/storybook/. `npm run build:deploy` le construit sous `dist/storybook` pour le site principal comme pour Vercel.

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
5. Après validation du site et de `/storybook/`, remplacer les deux anciens liens Netlify en tête de ce README par les URL Vercel.

Une fois l'intégration GitHub activée, Vercel construit automatiquement chaque push sur `main`. Le fichier `public/_redirects` reste utile à l'ancien déploiement Netlify ; Vercel utilise `vercel.json`.

La PWA se teste sur la version de production (`npm run build`, puis `npm run preview`) ou sur le site HTTPS. La première visite met en cache l’application ; les pages déjà chargées restent disponibles hors ligne. Les tests unitaires et Playwright sont aussi lancés par GitHub Actions lors d’un push ou d’une pull request sur `main` (`.github/workflows/ci.yml`).

En production, ouvrir les outils de développement > Console, naviguer sur plusieurs pages puis interagir avec le site : les mesures LCP, INP et CLS et leur appréciation (`good`, `needs-improvement`, `poor`) s’y affichent. Pour une mesure agrégée d’utilisateurs réels, utiliser PageSpeed Insights/CrUX lorsque le site dispose de données suffisantes ; les mesures de console sont locales à la visite et ne sont pas envoyées à un service tiers.
