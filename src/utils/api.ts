import { useEffect, useState } from 'react'
import type { Category, Page, Recipe, RecipeInput, Result } from '../data/recipe'
import { env } from './env'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  // Se il server non risponde aspetto al massimo 12 secondi.
  const res = await fetch(`${env.backendUrl}${path}`, { ...options, signal: AbortSignal.timeout(12000) })
  // fetch non lancia errori per un 404, quindi controllo lo stato.
  if (!res.ok) throw new Error('Richiesta non riuscita')
  return res.json()
}

export async function loadBook() {
  const [recipes, categories] = await Promise.all([
    request<Recipe[]>('/recipes'),
    request<Category[]>('/categories'),
  ])
  return { recipes, categories }
}

export async function loadPage(search: URLSearchParams) {
  const title = search.get('titolo')?.trim()
  const category = search.get('categoria')
  const sort = search.get('ordine') || 'title'

  // Con _where gli id restano stringhe.
  const query = new URLSearchParams({
    _where: JSON.stringify({
      title: title ? { contains: title } : undefined,
      categoryId: category ? { eq: category } : undefined,
    }),
    _sort: ['minutes', '-minutes', '-title'].includes(sort) ? sort : 'title',
    _page: search.get('pagina') || '1',
    _per_page: '10',
  })
  return request<Page>(`/recipes?${query}`)
}

export async function saveRecipe(data: RecipeInput, id?: string) {
  return request<Recipe>(id ? `/recipes/${id}` : '/recipes', {
    method: id ? 'PATCH' : 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  })
}

export async function deleteRecipe(id: string) {
  return request<Recipe>(`/recipes/${id}`, { method: 'DELETE' })
}

const emptySearch = new URLSearchParams()

export function useLoad<T>(load: (search: URLSearchParams) => Promise<T>, search = emptySearch) {
  const [result, setResult] = useState<Result<T>>({ status: 'loading' })
  const loading = result.status === 'loading'

  useEffect(() => {
    if (!loading) return
    // Ignoro le risposte arrivate dopo che la ricerca è cambiata.
    let current = true

    async function fetchData() {
      try {
        const data = await load(search)
        if (current) setResult({ status: 'ready', data })
      } catch {
        if (current) setResult({ status: 'error' })
      }
    }

    fetchData()
    return () => { current = false }
  }, [load, search, loading])

  function retry() {
    setResult({ status: 'loading' })
  }

  return { result, setResult, retry }
}
