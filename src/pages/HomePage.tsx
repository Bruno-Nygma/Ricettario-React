import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import Button from '../components/Button'
import DayMenu from '../components/DayMenu'
import WeekButton from '../components/WeekButton'
import { useBook } from '../context/BookContext'
import type { Recipe } from '../data/recipe'
import { categoryColor } from '../utils/category'
import { cn } from '../utils/cn'
import { dateKey, firstDay, lastDay, fullDate, limitDate, localDate, monthGrid, months, shortDate } from '../utils/dates'

type Menu = { start: 'day' | 'new' | 'recipe', recipe?: Recipe }
const select = 'rounded-full bg-gray-200 text-gray-900 py-2 px-3 font-semibold'

const HomePage = () => {
  const { plan } = useBook()
  // Quando menu vale null non ho nessuna finestra aperta.
  const [menu, setMenu] = useState<Menu | null>(null)
  const date = localDate(plan.selected)
  const month = date.getMonth()
  const year = date.getFullYear()

  useEffect(() => {
    document.title = 'Il mio calendario | Ricettario'
  }, [])

  function changeMonth(y: number, m: number) {
    // Se passo dal 31 gennaio a febbraio, mi fermo al 28 o al 29 invece di finire a marzo.
    const last = new Date(y, m + 1, 0).getDate()
    const day = Math.min(date.getDate(), last)
    plan.selectDay(limitDate(dateKey(new Date(y, m, day))))
  }

  return (
    <section className="max-w-6xl mx-auto py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="font-bold text-4xl">Il mio calendario</h1>
        <Link to="/nuova"><Button tabIndex={-1}><Plus /> Nuova ricetta</Button></Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem] items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex gap-2">
              <select aria-label="Mese" className={select} value={month} onChange={e => changeMonth(year, +e.target.value)}>
                {months.map((name, i) => <option key={name} value={i}>{name}</option>)}
              </select>
              <select aria-label="Anno" className={select} value={year} onChange={e => changeMonth(+e.target.value, month)}>
                {[2026, 2027, 2028, 2029, 2030].map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <Button variant="tertiary" className="px-5" onClick={() => plan.selectDay(limitDate(plan.today))}>Oggi</Button>
              <Button variant="secondary" onlyIcon aria-label="Mese precedente" disabled={year === 2026 && month === 0} onClick={() => changeMonth(year, month - 1)}><ChevronLeft /></Button>
              <Button variant="secondary" onlyIcon aria-label="Mese successivo" disabled={year === 2030 && month === 11} onClick={() => changeMonth(year, month + 1)}><ChevronRight /></Button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(name =>
              <div key={name} className="text-center text-sm font-semibold opacity-60">{name}</div>)}
            {monthGrid(year, month).map(day => <DayCell key={day} day={day} month={month} open={setMenu} />)}
          </div>
          <p className="mt-4 text-sm opacity-60">Premi un giorno o usa il tasto destro per pianificare.</p>
        </div>
        <WeekSidebar />
      </div>
      {menu && <DayMenu start={menu.start} recipe={menu.recipe} close={() => setMenu(null)} />}
    </section>
  )
}

type DayProps = { day: string, month: number, open: (menu: Menu) => void }

// Uso una casella per ogni data, compresi i giorni dei mesi vicini che completano la griglia.
const DayCell = ({ day, month, open }: DayProps) => {
  const { plan } = useBook()
  const meals = plan.mealsOn(day)
  const disabled = day < firstDay || day > lastDay

  function show(menu: Menu) {
    plan.selectDay(day)
    open(menu)
  }

  return (
    <div onContextMenu={event => {
      if (disabled) return
      event.preventDefault()
      show({ start: meals.length === 0 ? 'new' : 'day' })
    }} className={cn('min-w-0 min-h-24 p-1 rounded-2xl border border-gray-300',
      plan.days.includes(day) && 'bg-blue-500/10', day === plan.selected && 'border-2 border-blue-600')}>
      <button disabled={disabled} aria-label={fullDate(day) + ', ' + meals.length + ' ricette'}
        onClick={() => show({ start: 'day' })}
        className={cn('size-8 rounded-full text-sm enabled:cursor-pointer disabled:opacity-30',
          localDate(day).getMonth() !== month && 'opacity-40', day === plan.today && 'bg-blue-500 text-white opacity-100')}>
        {Number(day.slice(-2))}
      </button>
      {meals.map(recipe => (
        <button key={recipe.id} title={recipe.title}
          className={cn('block w-full truncate rounded-full px-2 py-1 mt-1 text-xs cursor-pointer', categoryColor(recipe.categoryId))}
          onClick={() => show({ start: 'recipe', recipe })}
          onContextMenu={event => {
            event.preventDefault()
            event.stopPropagation()
            show({ start: 'recipe', recipe })
          }}>{recipe.title}</button>
      ))}
    </div>
  )
}

const WeekSidebar = () => {
  const { recipes, plan } = useBook()
  // Tra le idee propongo le prime tre ricette che non ho ancora scelto per la settimana.
  const suggestions = recipes.filter(recipe => !plan.inWeek(recipe.id)).slice(0, 3)

  const item = (recipe: Recipe) => {
    const chosen = plan.inWeek(recipe.id)
    const when = plan.days.filter(day => plan.ids(day).includes(recipe.id)).map(shortDate).join(', ') || 'Da pianificare'
    return (
      <div key={recipe.id} className="flex items-center justify-between gap-2">
        <Link to={'/ricette/' + recipe.id} className="min-w-0 wrap-anywhere text-sm font-semibold">
          {recipe.title}
          <span className="block font-normal opacity-60">{recipe.minutes} min, {chosen ? when : recipe.difficulty}</span>
        </Link>
        <WeekButton recipe={recipe} compact />
      </div>
    )
  }
  const box = 'flex flex-col gap-4 p-5 rounded-4xl border border-gray-300'

  return (
    <aside className="flex flex-col gap-4">
      <section className={box}>
        <div>
          <h2 className="font-bold text-xl">La mia settimana</h2>
          <p className="text-sm opacity-60">{shortDate(plan.days[0])} – {shortDate(plan.days[6])}: {plan.week.length} {plan.label}, {plan.total} min</p>
        </div>
        {plan.week.length === 0 && <p className="text-sm">Scegli una ricetta qui sotto o aggiungila a un giorno.</p>}
        {plan.week.map(item)}
        <Link to="/ricette" className="text-sm text-blue-500 font-semibold">Sfoglia le ricette</Link>
      </section>
      {suggestions.length > 0 && (
        <section className={box}>
          <h2 className="font-bold text-xl">Idee per il menu</h2>
          {suggestions.map(item)}
        </section>
      )}
    </aside>
  )
}

export default HomePage
