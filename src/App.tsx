import { Outlet, ScrollRestoration } from 'react-router'
import { Sidebar } from './components/Sidebar'
import styles from './App.module.css'

/** The parts that stay on every page. Outlet is where the current page goes. */
function App() {
  return (
    <>
      <Sidebar />
      <main className={styles.main}>
        <Outlet />
      </main>
      {/* New pages start at the top, and Back returns to where you were */}
      <ScrollRestoration />
    </>
  )
}

export default App
