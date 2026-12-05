// Agenda de la médiathèque : rendez-vous réguliers, dont on calcule la prochaine date à partir d'aujourd'hui.
// upcomingEvents(date) est pur (date injectable) pour être testé.

/** Règles de récurrence. `weekday` suit getDay() (0 = dimanche) ; `nth` : 1 = premier du mois, -1 = dernier. */
export const RECURRING_EVENTS = [
  { id: 'conte', title: 'L’heure du conte', weekday: 3, hour: 10, minute: 30, place: 'Salle jeunesse',
    audience: 'Dès 4 ans', text: 'Albums lus à voix haute, comptines et petites histoires pour rêver ensemble.' },
  { id: 'club', title: 'Club de lecture', weekday: 4, nth: 1, hour: 18, minute: 0, place: 'Salon de lecture',
    audience: 'Adultes', text: 'Un livre, des avis qui se croisent, un thé : on refait le monde à partir d’une page.' },
  { id: 'atelier', title: 'Atelier numérique', weekday: 6, hour: 14, minute: 0, place: 'Espace numérique',
    audience: 'Tout public', text: 'Liseuses, livres en ligne, recherche dans le catalogue : on vous montre tout, pas à pas.' },
  { id: 'troc', title: 'Troc de livres', weekday: 6, nth: -1, hour: 10, minute: 0, place: 'Hall d’accueil',
    audience: 'Tout public', text: 'Apportez un livre que vous avez aimé, repartez avec celui d’un inconnu.' },
]

function nthWeekdayOfMonth(year, month, weekday, nth) {
  if (nth > 0) {
    const first = new Date(year, month, 1)
    const offset = (weekday - first.getDay() + 7) % 7
    return new Date(year, month, 1 + offset + (nth - 1) * 7)
  }
  const last = new Date(year, month + 1, 0)
  const offset = (last.getDay() - weekday + 7) % 7
  return new Date(year, month, last.getDate() - offset)
}

/** Prochaine occurrence (à partir de `from`, incluse si l'heure n'est pas passée). */
export function nextOccurrence(event, from = new Date()) {
  const at = (day) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), event.hour, event.minute)
  if (!event.nth) {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate())
    for (let i = 0; i < 8; i += 1) {
      const candidate = at(new Date(day.getFullYear(), day.getMonth(), day.getDate() + i))
      if (candidate.getDay() === event.weekday && candidate >= from) return candidate
    }
  }
  for (let m = 0; m < 3; m += 1) {
    const candidate = at(nthWeekdayOfMonth(from.getFullYear(), from.getMonth() + m, event.weekday, event.nth))
    if (candidate >= from) return candidate
  }
  return null
}

/** Événements à venir, triés du plus proche au plus lointain, avec leur date calculée. */
export function upcomingEvents(from = new Date()) {
  return RECURRING_EVENTS
    .map((event) => ({ ...event, date: nextOccurrence(event, from) }))
    .filter((event) => event.date)
    .sort((a, b) => a.date - b.date)
}
