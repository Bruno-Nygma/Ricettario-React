import { useState } from 'react'
import { Link } from 'react-router'
import { useBook } from '../context/BookContext'
import { firstDay, lastDay, fullDate } from '../utils/dates'
import type { Recipe } from '../data/recipe'
import Button from './Button'
import Modal from './Modal'
import RecipeForm from './RecipeForm'

const field = 'w-full rounded-full bg-gray-200 text-gray-900 py-3 px-4'

// Cambio il contenuto della stessa finestra a seconda di quello che voglio fare.
type Mode = 'day' | 'new' | 'recipe' | 'copy' | 'edit'

type Props = { start: Mode, recipe?: Recipe, close: () => void }
export default function DayMenu({ start, recipe, close }: Props) {
  const { recipes, plan } = useBook()
  const day = plan.selected
  const [mode, setMode] = useState<Mode>(start)
  const [busy, setBusy] = useState(false)
  const [destination, setDestination] = useState('')
  const [choice, setChoice] = useState('')
  // Nella tendina lascio solo le ricette che posso ancora aggiungere a questo giorno.
  const options = recipes.filter(recipe => !plan.ids(day).includes(recipe.id))
  const duplicate = recipe && plan.ids(destination).includes(recipe.id)
  const titles = {
    day: 'Menu del giorno', new: 'Nuova ricetta', recipe: recipe?.title || '',
    copy: 'Copia in un altro giorno', edit: 'Modifica ricetta',
  }

  function put(id: string, date = day) {
    plan.addToDay(id, date)
    close()
  }

  // Qui tolgo il pasto solo dalla data selezionata. La ricetta rimane nel ricettario.
  function remove(id: string) {
    plan.removeFrom(id, [day])
    close()
  }

  return <Modal title={titles[mode]} close={close} busy={busy}>
    <p className="text-blue-500 font-semibold">{fullDate(day)}</p>
    {mode === 'day' && <>
      {plan.mealsOn(day).map(item => <div className="flex items-center justify-between gap-4" key={item.id}>
        <Link to={'/ricette/' + item.id}>{item.title}<span className="block text-sm opacity-60">{item.minutes} min</span></Link>
        <Button variant="danger" className="px-4" onClick={() => remove(item.id)}>Rimuovi</Button>
      </div>)}
      {options.length > 0 && <div className="flex gap-2">
        <select aria-label="Scegli dal ricettario" className={field} value={choice} onChange={e => setChoice(e.target.value)}>
            <option value="">Seleziona ricetta…</option>
            {options.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
        <Button disabled={!choice} onClick={() => put(choice)}>Aggiungi</Button>
      </div>}
      <Button variant="tertiary" onClick={() => setMode('new')}>Crea una nuova ricetta</Button>
    </>}
    {mode === 'recipe' && recipe && <div className="flex flex-col gap-2">
      <Link className="text-center text-blue-500 font-semibold" to={'/ricette/' + recipe.id}>Apri ricetta</Link>
      <Button variant="secondary" onClick={() => setMode('edit')}>Modifica ricetta</Button>
      <Button onClick={() => setMode('copy')}>Copia in un’altra data</Button>
      <Button variant="danger" onClick={() => remove(recipe.id)}>Rimuovi dal giorno</Button>
    </div>}
    {mode === 'copy' && recipe && <form className="flex flex-col gap-4" onSubmit={event => {
      event.preventDefault()
      // Per copiare riuso l'id della ricetta. In questo modo conservo anche il pasto di partenza.
      if (destination && !duplicate) put(recipe.id, destination)
    }}>
      <p>«{recipe.title}» resterà anche nel giorno di partenza.</p>
      <label className="flex flex-col gap-2">Data di destinazione
        <input className={field} type="date" min={firstDay} max={lastDay} required value={destination}
          onChange={event => setDestination(event.target.value)} />
        {duplicate && <small role="alert" className="text-red-500">Questa ricetta è già presente in quel giorno.</small>}
      </label>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="tertiary" onClick={() => setMode('recipe')}>Indietro</Button>
        <Button disabled={!destination || duplicate}>Copia ricetta</Button>
      </div>
    </form>}
    {(mode === 'new' || mode === 'edit') && <>
      {mode === 'new' && <button className="self-start text-blue-500 cursor-pointer" onClick={() => setMode('day')}>← Scegli una ricetta esistente</button>}
      <RecipeForm recipe={mode === 'edit' ? recipe : undefined} onBusy={setBusy}
        cancel={() => setMode(mode === 'edit' ? 'recipe' : 'day')}
        done={item => mode === 'new' ? put(item.id) : close()} />
    </>}
  </Modal>
}
