import { useBook } from '../context/BookContext'
import type { Recipe } from '../data/recipe'
import { categoryColor } from '../utils/category'
import { cn } from '../utils/cn'

const CategoryLabel = ({ recipe }: { recipe: Recipe }) => {
  const { categories } = useBook()
  const name = categories.find(item => item.id === recipe.categoryId)?.name
  return <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', categoryColor(recipe.categoryId))}>{name || 'Senza categoria'}</span>
}

export default CategoryLabel
