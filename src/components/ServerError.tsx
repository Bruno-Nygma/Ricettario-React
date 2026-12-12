import Button from './Button'

const ServerError = ({ retry }: { retry: () => void }) => (
  <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
    <h2 className="font-bold text-2xl">Ricette non disponibili</h2>
    <p className="opacity-60">Controlla che JSON Server sia avviato e riprova.</p>
    <Button onClick={retry}>Riprova</Button>
  </div>
)

export default ServerError
