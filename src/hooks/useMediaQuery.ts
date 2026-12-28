import { useSyncExternalStore } from 'react'

/** True while a CSS media query matches. The component updates when that changes. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    // How to listen for a change, and how to stop listening
    (onChange) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    // How to read the answer right now
    () => window.matchMedia(query).matches,
  )
}
