// Uso questo tipo per controllare che ogni ricetta abbia i campi giusti.
export type Recipe = {
  id: string
  title: string
  minutes: number
  servings: number
  difficulty: 'facile' | 'media' | 'difficile'
  vegetarian: boolean
  categoryId: string
}

// Per esempio, negli arrosticini categoryId vale "3". Con questo id trovo la categoria "Secondi".
export type Category = { id: string, name: string }

// Quando creo una ricetta lascio che sia il server a scegliere l'id.
export type RecipeInput = Omit<Recipe, 'id'>

// In data ho le ricette della pagina, in items il numero di tutti i risultati.
export type Page = { data: Recipe[], items: number, pages: number, prev: number | null }

// Per evitare di mostrare la lista mentre carica, tengo un solo stato alla volta.
export type Result<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready', data: T }
