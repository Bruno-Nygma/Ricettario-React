import { useState } from 'react'
import { Loader2, Plus, Save } from 'lucide'
import { MorphIcon } from 'morphicons/react'
import { saveRecipe } from '../utils/api'
import { useBook } from '../context/BookContext'
import type { Recipe, RecipeInput } from '../data/recipe'
import { cn } from '../utils/cn'
import Button from './Button'

type RecipeFormProps = {
  recipe?: Recipe
  done: (recipe: Recipe) => void
  cancel: () => void
  onBusy?: (busy: boolean) => void
}

type Errors = Partial<Record<keyof RecipeInput | 'server', string>>

const emptyValues: RecipeInput = { title: '', minutes: 0, servings: 0, categoryId: '', difficulty: 'facile', vegetarian: false }
const input = 'bg-gray-200 text-gray-900 rounded-full w-full py-2 px-4'
const error = 'text-red-500 text-xs'

function validate(values: RecipeInput) {
  const errors: Errors = {}
  if (!values.title.trim()) errors.title = 'Scrivi il nome della ricetta.'
  if (!(values.minutes > 0)) errors.minutes = 'Inserisci minuti maggiori di zero.'
  if (!Number.isInteger(values.servings) || values.servings <= 0) errors.servings = 'Inserisci un numero intero di persone maggiore di zero.'
  if (!values.categoryId) errors.categoryId = 'Scegli una categoria.'
  return errors
}

const RecipeForm = ({ recipe, done, cancel, onBusy }: RecipeFormProps) => {
    const { categories, saved, setSaving } = useBook()
  const [values, setValues] = useState<RecipeInput>(recipe ?? emptyValues)
  const [errors, setErrors] = useState<Errors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function set<K extends keyof RecipeInput>(name: K, value: RecipeInput[K]) {
    setValues(prev => ({ ...prev, [name]: value }))
  }

  async function onSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isSubmitting) return
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return

    setIsSubmitting(true)
    setSaving(true)
    onBusy?.(true)
    try {
      const result = await saveRecipe({ ...values, title: values.title.trim() }, recipe?.id)
      saved(result)
      done(result)
    } catch {
      setErrors({ server: 'Salvataggio non riuscito. Controlla il server e riprova.' })
    } finally {
      setIsSubmitting(false)
      setSaving(false)
      onBusy?.(false)
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="mt-4">
      <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
        <input aria-label="Titolo" placeholder="Titolo" className={input}
          value={values.title} onChange={e => set('title', e.target.value)} />
        {errors.title && <p role="alert" className={error}>{errors.title}</p>}

        <input aria-label="Minuti" placeholder="Minuti" type="number" min={1} className={input}
          value={values.minutes || ''} onChange={e => set('minutes', +e.target.value)} />
        {errors.minutes && <p role="alert" className={error}>{errors.minutes}</p>}

        <input aria-label="Persone" placeholder="Persone" type="number" min={1} className={input}
          value={values.servings || ''} onChange={e => set('servings', +e.target.value)} />
        {errors.servings && <p role="alert" className={error}>{errors.servings}</p>}

        <select aria-label="Categoria" className={input}
          value={values.categoryId} onChange={e => set('categoryId', e.target.value)}>
          <option value="">Scegli una categoria…</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {errors.categoryId && <p role="alert" className={error}>{errors.categoryId}</p>}

        <select aria-label="Difficoltà" className={input}
          value={values.difficulty} onChange={e => set('difficulty', e.target.value as Recipe['difficulty'])}>
          <option value="facile">Facile</option>
          <option value="media">Media</option>
          <option value="difficile">Difficile</option>
        </select>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={values.vegetarian} onChange={e => set('vegetarian', e.target.checked)} />
          Vegetariana
        </label>
        {errors.server && <p role="alert" className={error}>{errors.server}</p>}

        <div className="flex flex-wrap gap-4">
          <Button>
            <MorphIcon className={cn(isSubmitting && 'animate-spin')}
              icon={isSubmitting ? Loader2 : recipe ? Save : Plus} />
            {recipe ? 'Salva modifiche' : 'Crea ricetta'}
          </Button>
          <Button type="button" variant="tertiary" onClick={cancel}>Annulla</Button>
        </div>
      </fieldset>
    </form>
  )
}

export default RecipeForm
