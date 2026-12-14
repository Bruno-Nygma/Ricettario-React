import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { deleteRecipe, loadBook, useLoad } from '../utils/api'
import { BookContext, usePlan } from '../context/BookContext'
import type { Recipe } from '../data/recipe'
import Modal from '../components/Modal'
import ServerError from '../components/ServerError'
import { MorphIcon } from 'morphicons/react'
import { Moon, Sun } from 'lucide'
import Button from '../components/Button'
import { cn } from '../utils/cn'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn('py-2 px-4 rounded-full', isActive && 'bg-blue-500 text-white')

const MainLayout = () => {
  const { result, setResult, retry } = useLoad(loadBook)
  const [dark, setDark] = useState(localStorage.getItem('ricettario-theme') === 'dark')
  // In confirm tengo la ricetta da confermare, in deleting l'id di quella che sto eliminando.
  const [confirm, setConfirm] = useState<Recipe | null>(null)
  const [deleting, setDeleting] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const { recipes, categories } = result.status === 'ready' ? result.data : { recipes: [], categories: [] }
  // Escludo subito dal totale la ricetta che sto eliminando.
  const plan = usePlan(recipes.filter(recipe => recipe.id !== deleting))

  function saved(recipe: Recipe) {
    // Lavoro su una copia. Se findIndex restituisce -1, la ricetta è nuova e la aggiungo in fondo.
    const updated = [...recipes]
    const index = updated.findIndex(item => item.id === recipe.id)
    if (index === -1) updated.push(recipe)
    else updated[index] = recipe

    setResult({ status: 'ready', data: { recipes: updated, categories } })
    setError('')
  }

  async function remove(recipe: Recipe) {
    if (deleting) return
    setConfirm(null)
    setError('')
    // Nascondo la ricetta ma la tengo in memoria finché il server non conferma.
    setDeleting(recipe.id)
    try {
      await deleteRecipe(recipe.id)
      const remaining = recipes.filter(item => item.id !== recipe.id)
      setResult({ status: 'ready', data: { recipes: remaining, categories } })
      // Solo dopo la conferma la tolgo anche da tutti i giorni del calendario.
      plan.removeFrom(recipe.id)
      if (pathname === '/ricette/' + recipe.id) navigate('/ricette', { replace: true })
    } catch {
      setError('Eliminazione non riuscita. La ricetta è tornata al suo posto.')
    } finally {
      // Alla fine svuoto deleting. Se il server ha dato errore, la ricetta torna al suo posto.
      setDeleting('')
    }
  }

  // Salvo il tema nel browser così lo ritrovo quando riapro il sito.
  function toggleTheme() {
    localStorage.setItem('ricettario-theme', dark ? 'light' : 'dark')
    setDark(!dark)
  }

  const summary = `${plan.week.length} ${plan.label} · ${plan.total} min`
  const book = { recipes, categories, plan, saved, askDelete: setConfirm, deleting, setSaving }

  // Tengo l'intestazione fuori da Routes perché deve restare visibile anche quando cambio pagina.
  return <div className={cn('min-h-screen pb-12 bg-white text-gray-900', dark && 'dark scheme-dark bg-gray-900 text-gray-100')}>
    <header className="border-b border-gray-300" inert={!!deleting || saving}>
      <div className="max-w-6xl mx-auto p-4 flex flex-wrap items-center justify-between gap-4">
        <Link className="flex items-center gap-2 font-bold text-2xl" to="/"><img src="/pentola.svg" alt="" width="40" height="40" />Ricettario</Link>
        <nav className="flex gap-2 font-semibold">
          <NavLink to="/" className={linkClass}>Calendario</NavLink>
          <NavLink to="/ricette" className={linkClass}>Ricette</NavLink>
          <NavLink to="/nuova" className={linkClass}>Nuova</NavLink>
        </nav>
        <Link className="text-right text-sm" to="/" aria-live="polite">
          <span className="block opacity-60">{plan.range}</span>
          <strong>{result.status === 'ready' ? summary : 'Totali non disponibili'}</strong>
        </Link>
        <Button variant="secondary" onlyIcon aria-label={dark ? 'Tema chiaro' : 'Tema scuro'} onClick={toggleTheme}>
          <MorphIcon icon={dark ? Sun : Moon} />
        </Button>
      </div>
    </header>
    <main className="px-4">
      {deleting && <p role="status" className="py-3 text-center">Eliminazione in corso…</p>}
      {error && <div role="alert" className="flex items-center justify-between py-3 text-red-500">{error}
        <button aria-label="Chiudi errore" onClick={() => setError('')}>×</button>
      </div>}
      {result.status === 'loading' && <p role="status">Caricamento del ricettario…</p>}
      {result.status === 'error' && <ServerError retry={retry} />}
      {result.status === 'ready' && <BookContext.Provider value={book}>
        <div inert={!!deleting}>
          <Outlet />
        </div>
        {confirm && <Modal title="Elimina ricetta?" close={() => setConfirm(null)}>
          <p>«{confirm.title}» verrà eliminata dal ricettario e da tutti i giorni del calendario.</p>
          <div className="flex justify-end gap-2">
            <Button variant="tertiary" onClick={() => setConfirm(null)}>Annulla</Button>
            <Button variant="danger" onClick={() => remove(confirm)}>Elimina definitivamente</Button>
          </div>
        </Modal>}
      </BookContext.Provider>}
    </main>
  </div>
}

export default MainLayout
