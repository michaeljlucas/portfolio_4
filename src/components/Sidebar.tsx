import { useEffect, useRef, useState } from 'react'
import { NavLink as RouterLink } from 'react-router'
import { sidebar } from '../config/sidebar'
import { links } from '../data/links'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { NavLink } from './NavLink'
import reveal from '../styles/reveal.module.css'
import styles from './Sidebar.module.css'

export function Sidebar() {
  const [open, setOpen] = useState(false)
  // Same width as the media query in Sidebar.module.css
  const phone = useMediaQuery('(max-width: 640px)')
  // On phones the sidebar is a bar across the top, which never opens
  const expanded = open && !phone

  const nav = useRef<HTMLElement>(null)
  const timer = useRef(0)
  const lastPointer = useRef('mouse')

  /** A new call cancels the one still waiting, so a quick in and out does nothing */
  function changeAfter(delay: number, nextOpen: boolean) {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(nextOpen), delay)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  // Touch has no "pointer left", so a tap anywhere else closes it
  useEffect(() => {
    if (!open) return
    function closeOnTapOutside(event: PointerEvent) {
      const inside = nav.current?.contains(event.target as Node)
      if (event.pointerType !== 'mouse' && !inside) setOpen(false)
    }
    window.addEventListener('pointerdown', closeOnTapOutside)
    return () => window.removeEventListener('pointerdown', closeOnTapOutside)
  }, [open])

  return (
    // The nav isn't a control itself. It only watches the links inside it.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <nav
      ref={nav}
      // The wheel looks this up, to put some color behind the glass
      id="sidebar"
      className={`${styles.sidebar} ${expanded ? styles.expanded : ''}`}
      aria-label="Main"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') changeAfter(sidebar.openDelay, true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') changeAfter(sidebar.closeDelay, false)
      }}
      onPointerDown={(event) => {
        lastPointer.current = event.pointerType
      }}
      // The first tap opens the sidebar instead of following the link under it.
      // "Capture" means this runs before the link hears about the click.
      onClickCapture={(event) => {
        const tapped = lastPointer.current !== 'mouse'
        if (tapped && !open && !phone) {
          event.preventDefault()
          event.stopPropagation()
          changeAfter(0, true)
        }
      }}
      onFocus={(event) => {
        // focus-visible means it came from the keyboard, not from a click
        if (event.target.matches(':focus-visible')) changeAfter(0, true)
      }}
      onBlur={(event) => {
        const stillInside = event.currentTarget.contains(event.relatedTarget)
        const hovered = event.currentTarget.matches(':hover')
        if (!stillInside && !hovered) changeAfter(0, false)
      }}
    >
      <RouterLink className={styles.profile} to="/">
        <img className={styles.photo} src="/images/me.jpg" width="36" height="36" alt="" />
        <span className={expanded || phone ? reveal.shown : reveal.hidden}>michael lucas</span>
        <span className="visually-hidden">, all projects</span>
      </RouterLink>
      {links
        .filter((link) => !link.hidden)
        .map((link) => (
          <NavLink
            key={link.label}
            type={link.type}
            icon={link.icon}
            label={link.label}
            href={link.href}
            compact={!expanded}
          />
        ))}
    </nav>
  )
}
