import { createContext, use, useState } from 'react'
import type { Category, Recipe } from '../data/recipe'
import { dateKey, limitDate, shortDate, weekDays } from '../utils/dates'

// Qui raccolgo i dati e i comandi che mi servono in più pagine.
type Book = {
  recipes: Recipe[]
  categories: Category[]
  plan: ReturnType<typeof usePlan>
  saved: (recipe: Recipe) => void
  askDelete: (recipe: Recipe) => void
  deleting: string,
  setSaving: (saving: boolean) => void
}

export const BookContext = createContext<Book | null>(null)

// Con useBook leggo gli stessi dati dalla lista, dal calendario e dal modulo.
export function useBook() {
  const book = use(BookContext)
  if (!book) throw new Error('Ricettario non disponibile')
  return book
}

// Per ogni data salvo solo gli id. Se modifico i minuti, mi basta aggiornare la ricetta una volta.
// Per esempio, in "week-2026-12-07" tengo le ricette che non ho ancora assegnato a un giorno.
type Plan = Record<string, string[]>

function readPlan(): Plan {
  try {
    return JSON.parse(localStorage.getItem('ricettario-plan') || '{}')
  } catch {
    // Se non riesco a leggere il piano salvato, parto da un calendario vuoto.
    return {}
  }
}

export function usePlan(recipes: Recipe[]) {
  const [today] = useState(() => dateKey(new Date()))
  const [selected, setSelected] = useState(() => limitDate(localStorage.getItem('ricettario-day') || today))
  const [plan, setPlan] = useState(readPlan)
  const days = weekDays(selected)
  const weekKey = 'week-' + days[0]
  // Controllo sia le scelte da pianificare sia i sette giorni della settimana.
  const weekKeys = [weekKey, ...days]

  function selectDay(day: string) {
    setSelected(day)
    localStorage.setItem('ricettario-day', day)
  }

  function store(next: Plan) {
    setPlan(next)
    // Il browser conserva testo, quindi trasformo il piano in una stringa JSON.
    localStorage.setItem('ricettario-plan', JSON.stringify(next))
  }

  function ids(key: string) {
    return plan[key] || []
  }

  // Mi basta trovare la ricetta in uno dei giorni o tra quelle da pianificare per mettere la spunta.
  function inWeek(id: string) {
    return weekKeys.some(key => ids(key).includes(id))
  }

  function mealsOn(day: string) {
    return recipes.filter(recipe => ids(day).includes(recipe.id))
  }

  // Passo un giorno o una settimana. Se non indico le date, tolgo la ricetta da tutto il calendario.
  function removeFrom(id: string, keys = Object.keys(plan)) {
    const next = { ...plan }
    for (const key of keys) next[key] = ids(key).filter(item => item !== id)
    store(next)
  }

  // Uso lo stesso pulsante per aggiungere e togliere una ricetta dalla settimana.
  function toggleWeek(id: string) {
    if (inWeek(id)) return removeFrom(id, weekKeys)
    store({ ...plan, [weekKey]: ids(weekKey).concat(id) })
  }

  function addToDay(id: string, day: string) {
    // Posso ripetere una ricetta in giorni diversi, ma nello stesso giorno la inserisco una volta sola.
    if (ids(day).includes(id)) return

    // Calcolo la settimana di destinazione perché posso copiare un pasto anche in un’altra settimana.
    const pending = 'week-' + weekDays(day)[0]
    const next = { ...plan }
    // Tolgo la ricetta dalle scelte senza data e la assegno al giorno scelto. Le altre date restano uguali.
    next[pending] = ids(pending).filter(item => item !== id)
    next[day] = ids(day).concat(id)
    store(next)
    selectDay(day)
  }

  // Parto dal catalogo così, anche se preparo gli arrosticini due volte, conto i loro 30 minuti una volta sola.
  const week = recipes.filter(recipe => inWeek(recipe.id))
  const total = week.reduce((sum, recipe) => sum + recipe.minutes, 0)

  const range = shortDate(days[0]) + ' – ' + shortDate(days[6])
  const label = week.length === 1 ? 'ricetta' : 'ricette'

  return {
    days, today, selected, week, total, label, range,
    selectDay, ids, inWeek, mealsOn, toggleWeek, addToDay, removeFrom,
  }
}
