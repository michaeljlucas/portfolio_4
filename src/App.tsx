import { useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { Sidebar } from './components/Sidebar'
import { useMediaQuery } from './hooks/useMediaQuery'
import { useTheme, type Theme } from './hooks/useTheme'
import styles from './App.module.css'

/** What App hands to the page inside it */
export type PageContext = {
  /** Videos and the glowing button hold still */
  paused: boolean
  theme: Theme
}

/** The parts that stay on every page. Outlet is where the current page goes. */
function App() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  // null means the visitor hasn't pressed the button, so their device setting decides
  const [choice, setChoice] = useState<boolean | null>(null)
  const paused = choice ?? reducedMotion
  const [theme, setTheme] = useTheme()

  return (
    <>
      <Sidebar
        paused={paused}
        onPausedChange={setChoice}
        theme={theme}
        onThemeChange={setTheme}
      />
      <main className={styles.main}>
        <Outlet context={{ paused, theme } satisfies PageContext} />
      </main>
      {/* New pages start at the top, and Back returns to where you were */}
      <ScrollRestoration />
    </>
  )
}

export default App
