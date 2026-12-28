import type { IconName } from '../components/Icon'

type SidebarLink = {
  type: 'internal' | 'external'
  icon: IconName
  label: string
  href: string
  /** Leaves the link out of the page completely */
  hidden?: boolean
}

/** In sidebar order */
export const links: SidebarLink[] = [
  {
    type: 'internal',
    icon: 'ai-lab',
    label: 'AI Lab',
    href: '/ai-lab',
    // Delete this line when the page exists
    hidden: true,
  },
  {
    type: 'external',
    icon: 'people',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/michael-lucas-4a075826',
  },
  {
    type: 'external',
    icon: 'document',
    label: 'Resume',
    href: '/Michael_Lucas_Resume_2027.pdf',
  },
]
