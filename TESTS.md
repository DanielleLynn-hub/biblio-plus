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

- Vitest : 10 tests passent sur 4 fichiers.
- Build de production : réussi avec Vite.
- Playwright : configuration créée ; l’installation du navigateur Chromium n’a pas pu être téléchargée dans l’environnement à cause d’erreurs réseau vers `cdn.playwright.dev`.

## Améliorations mobiles proposées

1. Ajouter un bouton de retour fixe sur la fiche livre.
2. Afficher les actions de favoris sous forme d’icône compacte pour réduire la hauteur des cartes.

## Optimisations réalisées

1. Images avec largeur et hauteur explicites et chargement différé hors premières cartes.
2. Pages du routeur chargées à la demande.
3. Recherche temporisée afin de limiter les recalculs.
