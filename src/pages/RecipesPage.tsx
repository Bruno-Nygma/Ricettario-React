import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AutoSkeleton } from 'auto-skeleton-react'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { loadPage, useLoad } from '../utils/api'
import { useBook } from '../context/BookContext'
import Button from '../components/Button'
import type { Recipe } from '../data/recipe'
import CategoryLabel from '../components/CategoryLabel'
import ServerError from '../components/ServerError'
import WeekButton from '../components/WeekButton'

const orders = [['title', 'Titolo A–Z'], ['-title', 'Titolo Z–A'], ['minutes', 'Meno minuti'], ['-minutes', 'Più minuti']]
const field = 'w-full rounded-full bg-gray-200 text-gray-900 py-3 px-4'
const placeholder: Recipe = { id: '', title: 'Ricetta in caricamento', minutes: 0, servings: 0, difficulty: 'facile', vegetarian: false, categoryId: '' }

const RecipesPage = () => {
  const { categories, recipes } = useBook()
  const [search, setSearch] = useSearchParams()

  useEffect(() => {
    document.title = 'Le mie ricette | Ricettario'
  }, [])

  // I filtri stanno nell'indirizzo, così il link conserva la ricerca.
  function change(name: string, value: string) {
    const next = new URLSearchParams(search)
    if (value) next.set(name, value)
    else next.delete(name)
    if (name !== 'pagina') next.delete('pagina')
    setSearch(next, { replace: name === 'titolo' })
  }

  return (
    <section className="w-full max-w-2xl mx-auto py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="font-bold text-4xl">Le mie ricette</h1>
        <Link to="/nuova">
          <Button><Plus /> Nuova ricetta</Button>
        </Link>
      </div>

      <input type="search" aria-label="Cerca per titolo" placeholder="Cerca..." className={`${field} mb-4`}
        value={search.get('titolo') || ''} onChange={e => change('titolo', e.target.value)} />
      <div className="flex gap-4 mb-6">
        <select aria-label="Categoria" className={field} value={search.get('categoria') || ''}
          onChange={e => change('categoria', e.target.value)}>
          <option value="">Tutte le categorie</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select aria-label="Ordina per" className={field} value={search.get('ordine') || 'title'}
          onChange={e => change('ordine', e.target.value)}>
          {orders.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </div>

      <Results key={search.toString() + ':' + recipes.length} change={change} />
    </section>
  )
}

const Results = ({ change }: { change: (name: string, value: string) => void }) => {
  const { deleting, askDelete } = useBook()
  const [search, setSearch] = useSearchParams()
  const { result, retry } = useLoad(loadPage, search)

  const row = (recipe: Recipe) => (
    <article key={recipe.id} className="flex flex-wrap items-center justify-between gap-4 p-4 pl-8 rounded-4xl border border-gray-300">
      <div>
        <Link to={'/ricette/' + recipe.id} className="font-semibold">{recipe.title}</Link>
        <div className="flex flex-wrap items-center gap-2 text-sm opacity-60">
          <CategoryLabel recipe={recipe} />
          <span>{recipe.minutes} min, {recipe.difficulty}{recipe.vegetarian && ', vegetariana'}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <WeekButton recipe={recipe} />
        <Button variant="danger" onlyIcon aria-label={'Elimina ' + recipe.title} disabled={!!deleting}
          onClick={() => askDelete(recipe)}>
          <Trash2 />
        </Button>
      </div>
    </article>
  )

  if (result.status === 'loading') return (
    <AutoSkeleton loading>
      <div className="flex flex-col gap-4">{['a', 'b', 'c'].map(id => row({ ...placeholder, id }))}</div>
    </AutoSkeleton>
  )
  if (result.status === 'error') return <ServerError retry={retry} />

  const page = result.data
  const number = page.prev ? page.prev + 1 : 1
  const visible = page.data.filter(recipe => recipe.id !== deleting)

  return (
    <>
      <div className="flex flex-col gap-4">
        {visible.map(row)}
        {!visible.length && !deleting && (
          <div className="flex flex-col items-center gap-4">
            <p>Nessuna ricetta trovata</p>
            <Button variant="secondary" onClick={() => setSearch({})}>Azzera filtri</Button>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between mt-6">
        <span>{page.items} {page.items === 1 ? 'risultato' : 'risultati'}</span>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onlyIcon aria-label="Pagina precedente" disabled={number <= 1}
            onClick={() => change('pagina', String(number - 1))}><ChevronLeft /></Button>
          <span>{number} / {page.pages}</span>
          <Button variant="secondary" onlyIcon aria-label="Pagina successiva" disabled={number >= page.pages}
            onClick={() => change('pagina', String(number + 1))}><ChevronRight /></Button>
        </div>
      </div>
    </>
  )
}

export default RecipesPage
