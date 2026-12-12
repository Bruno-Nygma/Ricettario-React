import { Link } from 'react-router'
import Button from './Button'

const Missing = ({ recipe = false }: { recipe?: boolean }) => (
  <div className="flex flex-col items-center gap-4 py-12 text-center">
    <h1 className="font-bold text-4xl">{recipe ? 'Ricetta non trovata' : 'Pagina non trovata'}</h1>
    <Link to="/ricette"><Button tabIndex={-1}>Vai alle ricette</Button></Link>
  </div>
)

export default Missing
