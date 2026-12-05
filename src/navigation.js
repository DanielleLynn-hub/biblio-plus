// Source unique de la navigation : en-tête, menu mobile, barre d'onglets et pied de page s'en servent.

/** Liens principaux, visibles en permanence sur grand écran. `badge` désigne le compteur affiché à côté. */
export const MAIN_LINKS = [
  { to: '/', label: 'Accueil', icon: 'home', exact: true },
  { to: '/catalogue', label: 'Catalogue', icon: 'compass' },
  { to: '/ma-bibliotheque', label: 'Ma bibliothèque', icon: 'library', badge: 'reading' },
  { to: '/favoris', label: 'Favoris', icon: 'star', badge: 'favorites' },
]

/** Menu déroulant « Services » : ce que la médiathèque propose au-delà du catalogue. */
export const SERVICES = [
  { to: { path: '/', hash: '#lire-en-ligne' }, label: 'Lire en ligne', icon: 'book',
    text: 'Des classiques du domaine public, en version intégrale.' },
  { to: { name: 'catalogue', query: { dispo: 'available' } }, label: 'Réserver un livre', icon: 'ticket',
    text: 'Choisissez un titre en rayon, retirez-le à l’accueil.' },
  { to: { path: '/', hash: '#agenda' }, label: 'Agenda', icon: 'calendar',
    text: 'Heure du conte, club de lecture, ateliers numériques.' },
  { to: '/contact', label: 'Infos pratiques et contact', icon: 'map-pin',
    text: 'Horaires, inscription, accès, questions à l’équipe.' },
  { to: '/droits-et-sources', label: 'Droits et sources', icon: 'scale',
    text: 'D’où viennent les textes et les couvertures.' },
]

/** Vrai si `link` correspond à la page affichée (préfixe d'URL, sauf pour l'accueil). */
export function isActiveLink(link, path) {
  return link.exact ? path === link.to : path === link.to || path.startsWith(link.to + '/')
}
