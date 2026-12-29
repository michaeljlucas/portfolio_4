import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import './styles/tokens.css'
import './styles/global.css'
import App from './App.tsx'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

/** Which page to show for each address. App is the frame around all of them. */
const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      {
        // Home shows both addresses itself, so there is nothing more to show for each
        element: <Home />,
        children: [
          { path: '/', element: null },
          { path: '/work/:slug', element: null },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
