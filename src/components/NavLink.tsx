import { Icon, type IconName } from './Icon'
import styles from './NavLink.module.css'

type NavLinkProps = {
  icon: IconName
  label: string
  href: string
  /** Icon only, for the closed sidebar. The label stays for screen readers. */
  compact?: boolean
} & (
  | { type: 'internal'; /** This is the page you are on */ current?: boolean }
  // An external link can never be the current page
  | { type: 'external'; current?: never }
)

export function NavLink({ type, icon, label, href, compact, current }: NavLinkProps) {
  const external = type === 'external'

  return (
    <a
      className={`${styles.link} ${styles[type]} ${compact ? styles.compact : ''}`}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      aria-current={current ? 'page' : undefined}
    >
      <Icon name={icon} />
      <span className={compact ? 'visually-hidden' : styles.label}>{label}</span>
      {external && <span className="visually-hidden">(opens in a new tab)</span>}
      {external && !compact && <Icon name="arrow-out" />}
    </a>
  )
}
