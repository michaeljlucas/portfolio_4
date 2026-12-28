import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import './styles/tokens.css'
import './styles/global.css'
import App from './App.tsx'
import { CaseStudy } from './features/case-study/CaseStudy'
import { ProjectWheel } from './features/wheel/ProjectWheel'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

/** Which page to show for each address. App is the frame around all of them. */
const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/work/:slug', element: <CaseStudy /> },
      // Temporary, while the wheel is being built
      { path: '/wheel', element: <ProjectWheel /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
