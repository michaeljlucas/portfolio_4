import type { MouseEvent } from 'react'

/** Goes to a section without adding to the history, so Back still closes the case study */
export function jumpToSection(event: MouseEvent, id: string) {
  // Leave "open in a new tab" to the browser
  if (event.metaKey || event.ctrlKey || event.shiftKey) return
  event.preventDefault()
  const section = document.getElementById(id)
  section?.scrollIntoView()
  // The keyboard goes along, so Tab continues from there
  section?.focus({ preventScroll: true })
}
