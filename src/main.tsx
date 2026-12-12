import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './index.css'
import MainLayout from './layouts/MainLayout'
import RecipesPage from './pages/RecipesPage'
import HomePage from './pages/HomePage'
import RecipePage from './pages/RecipePage'
import Missing from './components/Missing'

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/ricette', element: <RecipesPage /> },
      { path: '/nuova', element: <RecipePage create /> },
      { path: '/ricette/:id', element: <RecipePage /> },
      { path: '*', element: <Missing /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
