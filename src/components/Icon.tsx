import aiLab from '../assets/icons/ai-lab.svg?raw'
import arrowOut from '../assets/icons/arrow-out.svg?raw'
import chat from '../assets/icons/chat.svg?raw'
import document from '../assets/icons/document.svg?raw'
import people from '../assets/icons/people.svg?raw'
import styles from './Icon.module.css'

const icons = {
  'ai-lab': aiLab,
  'arrow-out': arrowOut,
  chat,
  document,
  people,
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
