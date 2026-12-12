import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useBook } from '../context/BookContext'
import Button from '../components/Button'
import RecipeForm from '../components/RecipeForm'
import CategoryLabel from '../components/CategoryLabel'
import Missing from '../components/Missing'
import WeekButton from '../components/WeekButton'

const RecipePage = ({ create = false }: { create?: boolean }) => {
  const { id } = useParams<{ id: string }>()
  const { recipes, askDelete, deleting } = useBook()
  const recipe = recipes.find(item => item.id === id)
  const navigate = useNavigate()
  // Ricordo quale ricetta sto modificando: cambiando pagina il modulo si chiude.
  const [editingId, setEditingId] = useState<string>()
  const editing = !!id && editingId === id

  useEffect(() => {
    document.title = `${create ? 'Nuova ricetta' : recipe?.title ?? 'Ricetta'} | Ricettario`
  }, [create, recipe?.title])

  if (id && deleting === id) return null
  if (!create && !recipe) return <Missing recipe />

  return (
    <div className="w-full max-w-md mx-auto py-8">
      <div className="flex items-center gap-3 mb-4">
        <Link to="/ricette" aria-label="Tutte le ricette">
          <Button variant="secondary" onlyIcon tabIndex={-1}><ArrowLeft /></Button>
        </Link>
        <h1 className="font-bold text-4xl wrap-anywhere">
          {create ? 'Nuova ricetta' : editing ? 'Modifica ricetta' : recipe?.title}
        </h1>
      </div>

      {create || editing ? (
        <RecipeForm key={id ?? 'new'} recipe={recipe}
          cancel={() => create ? navigate('/ricette') : setEditingId(undefined)}
          done={item => create ? navigate('/ricette/' + item.id, { replace: true }) : setEditingId(undefined)} />
      ) : recipe && (
        <div className="flex flex-col items-start gap-4">
          <CategoryLabel recipe={recipe} />
          <ul className="w-full rounded-4xl border border-gray-300 py-4 px-8 leading-8">
            <li>{recipe.minutes} minuti</li>
            <li>{recipe.servings} persone</li>
            <li>Difficoltà {recipe.difficulty}</li>
            <li>{recipe.vegetarian ? 'Vegetariana' : 'Non vegetariana'}</li>
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setEditingId(recipe.id)}><Pencil /> Modifica</Button>
            <WeekButton recipe={recipe} />
            <Button variant="danger" onlyIcon aria-label="Elimina" disabled={!!deleting}
              onClick={() => askDelete(recipe)}><Trash2 /></Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RecipePage
