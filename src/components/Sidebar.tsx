import { useEffect, useRef, useState } from 'react'
import { NavLink as RouterLink, useMatch } from 'react-router'
import { sidebar } from '../config/sidebar'
import { links } from '../data/links'
import { useMediaQuery } from '../hooks/useMediaQuery'
import type { Theme } from '../hooks/useTheme'
import { Icon } from './Icon'
import { NavLink } from './NavLink'
import { SettingButton } from './SettingButton'
import reveal from '../styles/reveal.module.css'
import styles from './Sidebar.module.css'

type SidebarProps = {
  paused: boolean
  onPausedChange: (paused: boolean) => void
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

/** A column that widens on hover. On phones: a bar across the top, with a menu that drops down. */
export function Sidebar({ paused, onPausedChange, theme, onThemeChange }: SidebarProps) {
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const inCaseStudy = useMatch('/work/:slug') !== null
  // Same width as the media query in Sidebar.module.css
  const phone = useMediaQuery('(max-width: 640px)')
  // Each one belongs to one layout, so turning a phone sideways can't leave both open
  const expanded = open && !phone
  const menu = menuOpen && phone
  // The menu always has room for the words
  const compact = !expanded && !phone

  const nav = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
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
    <>
      {/* Dims the page behind the menu. Tapping it closes the menu. */}
      <div
        className={`${styles.dim} ${menu ? styles.dimmed : ''}`}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />
      {/* The nav isn't a control itself. It only watches the links inside it. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <nav
        ref={nav}
        // The wheel looks this up, to put some color behind the glass
        id="sidebar"
        className={`${styles.sidebar} ${inCaseStudy ? styles.inCaseStudy : ''} ${expanded ? styles.expanded : ''} ${menu ? styles.menuOpen : ''}`}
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
        onClick={(event) => {
          // Following a link closes the menu. The settings leave it open.
          if ((event.target as Element).closest('a')) setMenuOpen(false)
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !menu) return
          // Escape also closes the case study, so don't let this one get that far
          event.stopPropagation()
          setMenuOpen(false)
          menuButton.current?.focus()
        }}
        onFocus={(event) => {
          // focus-visible means it came from the keyboard, not from a click
          if (event.target.matches(':focus-visible')) changeAfter(0, true)
        }}
        onBlur={(event) => {
          const stillInside = event.currentTarget.contains(event.relatedTarget)
          const hovered = event.currentTarget.matches(':hover')
          if (!stillInside && !hovered) changeAfter(0, false)
          // Tabbing past the end closes the menu. A tap on nothing has no relatedTarget.
          if (!stillInside && event.relatedTarget) setMenuOpen(false)
        }}
      >
        <div className={styles.top}>
          <RouterLink className={styles.profile} to="/">
            {/* The same link, but in a case study it says "Back". A new key makes React build
                this part again, so the new one fades in. */}
            <span key={inCaseStudy ? 'back' : 'me'} className={styles.who}>
              {inCaseStudy ? (
                <span className={styles.back}>
                  <Icon name="arrow-left" />
                </span>
              ) : (
                <img className={styles.photo} src="/images/me.jpg" width="36" height="36" alt="" />
              )}
              <span className={compact ? reveal.hidden : reveal.shown}>
                {inCaseStudy ? 'Back' : 'michael lucas'}
              </span>
            </span>
            <span className="visually-hidden">{inCaseStudy ? ' to all projects' : ', all projects'}</span>
          </RouterLink>
          {phone && (
            <button
              ref={menuButton}
              type="button"
              className={styles.menuButton}
              aria-expanded={menu}
              aria-controls="menu"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="visually-hidden">Menu</span>
              {/* Two lines, which cross to make an X */}
              <span className={styles.line} />
              <span className={styles.line} />
            </button>
          )}
        </div>

        <div id="menu" className={styles.drop}>
          <ul className={styles.list}>
            {links
              .filter((link) => !link.hidden)
              .map((link) => (
                <li key={link.label} className={styles.item}>
                  <NavLink
                    type={link.type}
                    icon={link.icon}
                    label={link.label}
                    href={link.href}
                    compact={compact}
                  />
                </li>
              ))}
            <li className={`${styles.item} ${styles.settings}`}>
              <SettingButton
                icon={paused ? 'play' : 'pause'}
                label={paused ? 'Play motion' : 'Pause motion'}
                longestLabel="Pause motion"
                compact={compact}
                onPress={() => onPausedChange(!paused)}
              />
              {/* The icon shows what you switch to */}
              <SettingButton
                icon={theme === 'dark' ? 'sun' : 'moon'}
                label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                compact={compact || phone}
                onPress={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
              />
            </li>
          </ul>
        </div>
      </nav>
    </>
  )
}
