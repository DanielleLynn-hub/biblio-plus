// Horaires d'ouverture de la bibliothèque : du mardi au samedi, de 10 h à 18 h.
// openingStatus(date) renvoie un libellé court, testable avec une date fixe.
export const OPEN_DAYS = [2, 3, 4, 5, 6] // getDay() : 0 = dimanche
export const OPEN_HOUR = 10
export const CLOSE_HOUR = 18
const DAY_NAMES = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

function nextOpeningDay(date) {
  for (let offset = 1; offset <= 7; offset += 1) {
    const day = (date.getDay() + offset) % 7
    if (OPEN_DAYS.includes(day)) return offset === 1 ? 'demain' : DAY_NAMES[day]
  }
  return ''
}

export function openingStatus(date = new Date()) {
  const isOpenDay = OPEN_DAYS.includes(date.getDay())
  const hour = date.getHours() + date.getMinutes() / 60
  if (isOpenDay && hour >= OPEN_HOUR && hour < CLOSE_HOUR) {
    return { open: true, label: `Ouvert aujourd’hui jusqu’à ${CLOSE_HOUR} h` }
  }
  if (isOpenDay && hour < OPEN_HOUR) {
    return { open: false, label: `Fermé, ouverture aujourd’hui à ${OPEN_HOUR} h` }
  }
  return { open: false, label: `Fermé, réouverture ${nextOpeningDay(date)} à ${OPEN_HOUR} h` }
}
