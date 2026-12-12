import { Check, Minus, Plus } from 'lucide-react'
import { useBook } from '../context/BookContext'
import type { Recipe } from '../data/recipe'
import Button from './Button'

const WeekButton = ({ recipe, compact }: { recipe: Recipe, compact?: boolean }) => {
  const { plan } = useBook()
  const chosen = plan.inWeek(recipe.id)
  const Icon = chosen ? (compact ? Minus : Check) : Plus
  return (
    <Button variant={chosen ? 'secondary' : 'tertiary'} onlyIcon={compact} className={compact ? 'h-10 shrink-0' : 'px-5'}
      aria-pressed={chosen} aria-label={(chosen ? 'Togli dalla settimana ' : 'Aggiungi alla settimana ') + recipe.title}
      onClick={() => plan.toggleWeek(recipe.id)}>
      <Icon className="size-4" />
      {!compact && (chosen ? 'In settimana' : 'Settimana')}
    </Button>
  )
}

export default WeekButton
