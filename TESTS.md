# Rapport des tests

Dernière exécution : 4 décembre 2026, Chromium (Playwright 1.65), build de production servi sur le port 4173.

## Synthèse

| Suite | Commande | Résultat |
|---|---|---|
| Tests unitaires (Vitest) | `npm run test:unit -- --run` | 11 fichiers, **35 tests réussis** |
| Tests navigateur (Playwright) | `npm run test:e2e -- --project=chromium` | **48 tests réussis** |
| Analyse statique | `npm run lint` | Aucune erreur |
| Build | `npm run build` | Réussi |

## Tests responsive

| Page | Taille | Résultat | Correctif appliqué |
|---|---:|---|---|
| Accueil, catalogue, fiche, lecteur, favoris, droits | 320, 375, 768, 1024, 1440 px | Aucun défilement horizontal (30 tests) | Grilles `minmax(0, 1fr)`, marges `--gutter` |
| Catalogue | 375 px | Couvertures coupées en bas | Cadre à proportion fixe et image en `object-fit: contain` positionnée en absolu |
| Catalogue | 320, 375, 768, 1440 px | Couvertures entières (4 tests) | Test automatisé qui compare la boîte de l’image à son cadre |
| Catalogue | 375 px | Liste « Trier par » sous le bouton Filtres | `select` en `width: 100%; min-width: 0` |
| En-tête | 375 px | Logo et boutons trop larges | Bouton Menu réduit à son icône (libellé conservé pour les lecteurs d’écran) |
| Fiche livre | 375 px | Modale adaptée, focus piégé puis restitué | `BaseModal` |
| Carrousel | 375 et 768 px | Bouton « Pause » : texte débordant d’un cercle de 44 px | Pause en icône ; sélecteur ciblé `.carousel__icon-button` |
| Carrousel | 320 px | Indicateurs de position sur les flèches | Indicateurs sur leur propre ligne sous 30 rem |
| Carrousel | 320, 375, 768 px | Aucun chevauchement ni débordement des contrôles (3 tests) | Test automatisé des boîtes englobantes |

## Parcours vérifiés automatiquement

- Menu mobile : ouverture, navigation, fermeture automatique.
- Thème sombre et palette Rose combinés et mémorisés.
- Catalogue : tri par date, filtre Roman + Disponibles, critères dans l’URL, restauration après rechargement, « Tout effacer ».
- Recherche sans accents depuis l’accueil (`emile zola` → Germinal).
- Demande de retrait : aucune coordonnée collectée, message honnête.
- Lecteur : chapitres Wikisource de Germinal et des Misérables, texte uniquement (pas de HTML distant).
- Les 13 fiches s’ouvrent avec leurs sources de lecture.

## Vérification en local

```sh
npm run test:unit -- --run
npx playwright install chromium
npm run test:e2e -- --project=chromium
npx playwright show-report
```

Si le disque système manque d’espace, définir un autre emplacement avant l’installation :

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'E:\ms-playwright'
npx playwright install chromium
```

## Core Web Vitals en production

Sur le site HTTPS, ouvrir la console, parcourir le site et interagir : LCP, INP et CLS s’affichent avec leur
appréciation. Seuils « bons » : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1.

## Améliorations mobiles proposées

1. Faire défiler automatiquement la puce de catégorie active dans la zone visible sur mobile.
2. Ajouter un bouton « Haut de page » sur les longues listes.

## Optimisations réalisées

1. Images dimensionnées, WebP, chargement différé sauf les deux premières cartes.
2. Vues du routeur chargées à la demande.
3. Recherche temporisée et requêtes Open Library annulées lorsqu’elles sont obsolètes.
