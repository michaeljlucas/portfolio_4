import aiLab from '../assets/icons/ai-lab.svg?raw'
import arrowLeft from '../assets/icons/arrow-left.svg?raw'
import arrowOut from '../assets/icons/arrow-out.svg?raw'
import arrowRight from '../assets/icons/arrow-right.svg?raw'
import chat from '../assets/icons/chat.svg?raw'
import chevronDown from '../assets/icons/chevron-down.svg?raw'
import close from '../assets/icons/close.svg?raw'
import document from '../assets/icons/document.svg?raw'
import minus from '../assets/icons/minus.svg?raw'
import moon from '../assets/icons/moon.svg?raw'
import pause from '../assets/icons/pause.svg?raw'
import people from '../assets/icons/people.svg?raw'
import play from '../assets/icons/play.svg?raw'
import plus from '../assets/icons/plus.svg?raw'
import sun from '../assets/icons/sun.svg?raw'
import styles from './Icon.module.css'

const icons = {
  'ai-lab': aiLab,
  'arrow-left': arrowLeft,
  'arrow-out': arrowOut,
  'arrow-right': arrowRight,
  chat,
  'chevron-down': chevronDown,
  close,
  document,
  minus,
  moon,
  pause,
  people,
  play,
  plus,
  sun,
}

/** Only the names in the list above. A typo is a type error. */
export type IconName = keyof typeof icons

type IconProps = {
  name: IconName
}

/** Decorative: hidden from screen readers, so the text beside it must do the naming. */
export function Icon({ name }: IconProps) {
  return (
    <span
      className={styles.icon}
      aria-hidden="true"
      // Safe here because the SVGs are our own files, never user input
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  )
}
