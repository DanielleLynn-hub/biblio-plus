# Rapport des tests

## Tests responsive

| Page | Taille | Résultat | Correctif |
|---|---:|---|---|
| Accueil | 375 x 667 | À vérifier avec Playwright | Menu burger et grille mobile |
| Accueil | 768 x 1024 | À vérifier avec Playwright | Grille à deux colonnes |
| Accueil | 1440 x 900 | À vérifier avec Playwright | Grille à quatre colonnes |
| Catalogue | 320 px | À vérifier | Contrôles adaptés et recherche temporisée |
| Fiche livre | 375 px | À vérifier | Modale adaptée à la largeur |
| Favoris | 1440 px | À vérifier | Liste issue du store Pinia |

## Résultats automatisés disponibles

- Vitest : 17 tests passent sur 8 fichiers.
- Build de production : réussi avec Vite.
- Playwright : 34 tests passent avec Chromium. Sous Windows, Chromium peut être installé sur un disque disposant de suffisamment d'espace en définissant `PLAYWRIGHT_BROWSERS_PATH`.

## Vérification en local

```sh
npm run test:unit -- --run
npx playwright install chromium
npm run test:e2e -- --project=chromium
npm run build
npm run preview
```

Si le disque système manque d'espace, ouvrir PowerShell et définir le chemin vers un disque avec au moins 1 Go libre avant l'installation et les tests :

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'E:\ms-playwright'
npx playwright install chromium
npm run test:e2e -- --project=chromium
```

Ouvrir ensuite l’adresse affichée par Vite Preview et tester les parcours. En cas d'échec réseau, réessayer depuis un réseau autorisant `cdn.playwright.dev`.

## Core Web Vitals en production

Sur le site HTTPS, ouvrir les outils de développement puis l’onglet Console. Parcourir le site et interagir, puis relever LCP, INP et CLS, ainsi que leur appréciation. Seuils « bons » : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. Ces valeurs émises par `web-vitals` sont celles de la visite courante ; elles ne sont pas transmises à un serveur. Utiliser PageSpeed Insights/CrUX pour les données agrégées réelles lorsque disponibles.

| Date | URL / outil | LCP | INP | CLS |
|---|---|---:|---:|---:|
| À mesurer après déploiement | Site en ligne / Console et PageSpeed Insights | — | — | — |

## Améliorations mobiles proposées

1. Ajouter un bouton de retour fixe sur la fiche livre.
2. Afficher les actions de favoris sous forme d’icône compacte pour réduire la hauteur des cartes.

## Optimisations réalisées

1. Images avec largeur et hauteur explicites et chargement différé hors premières cartes.
2. Pages du routeur chargées à la demande.
3. Recherche temporisée afin de limiter les recalculs.
