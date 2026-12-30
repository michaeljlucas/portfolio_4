import { useState } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'light' | 'dark'

/** Where the visitor's own choice is kept. index.html reads the same name. */
const STORAGE_KEY = 'theme'

function save(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Some browsers block storage. The choice then lasts until the page closes.
  }
}

/**
 * Light or dark. Everyone starts in light, and their own choice is remembered.
 * The colors come from data-theme on <html>: see tokens.css. A small script in index.html
 * sets it before anything is drawn, so the page never flashes in the wrong one.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme as Theme)

  /** Changes the colors and React's copy together */
  function apply(next: Theme) {
    document.documentElement.dataset.theme = next
    setTheme(next)
  }

  function changeTheme(next: Theme) {
    save(next)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || !document.startViewTransition) {
      apply(next)
      return
    }
    // The browser takes a picture of the page before and after, and fades between them.
    // flushSync makes React finish at once, so the second picture shows the new colors.
    document.startViewTransition(() => flushSync(() => apply(next)))
  }

  return [theme, changeTheme] as const
}
