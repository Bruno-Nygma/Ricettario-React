export const months = [
  'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
  'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre',
]
export const firstDay = '2026-01-01'
export const lastDay = '2030-12-31'

// Uso la data locale e aggiungo lo zero ai giorni e ai mesi con una sola cifra.
const twoDigits = (n: number) => String(n).padStart(2, '0')
export function dateKey(date: Date) {
  return [date.getFullYear(), twoDigits(date.getMonth() + 1), twoDigits(date.getDate())].join('-')
}

export const localDate = (key: string) => new Date(key + 'T12:00:00')
export const shortDate = (key: string) =>
  localDate(key).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
export const fullDate = (key: string) =>
  localDate(key).toLocaleDateString('it-IT', { dateStyle: 'full' })

// Tengo la data tra gennaio 2026 e dicembre 2030, anche se riapro un vecchio piano.
export function limitDate(key: string) {
  if (key < firstDay) return firstDay
  if (key > lastDay) return lastDay
  return key
}

// Per una settimana parto e finisco nello stesso giorno, poi completo la riga da lunedì a domenica.
export function weekDays(start: string, end = start) {
  const date = localDate(start)
  // Con getDay() la domenica vale 0. Calcolo quanti giorni devo tornare indietro per arrivare a lunedì.
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  const days: string[] = []
  // Continuo fino alla domenica per completare anche l’ultima riga del calendario.
  while (dateKey(date) <= end || days.length % 7 !== 0) {
    days.push(dateKey(date))
    date.setDate(date.getDate() + 1)
  }
  return days
}

export function monthGrid(year: number, month: number) {
  // Il giorno 0 del mese successivo è l'ultimo di questo mese. Funziona anche per febbraio.
  return weekDays(dateKey(new Date(year, month, 1)), dateKey(new Date(year, month + 1, 0)))
}
