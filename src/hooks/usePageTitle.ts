import { useEffect } from 'react'

// The one in index.html, which the home page keeps
const homeTitle = document.title

/** Names the browser tab while a page is open, and gives the home page's name back after */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Michael Lucas`
    return () => {
      document.title = homeTitle
    }
  }, [title])
}
