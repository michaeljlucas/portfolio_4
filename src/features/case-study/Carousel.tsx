import { useRef, useState, type KeyboardEvent } from 'react'
import { IconButton } from '../../components/IconButton'
import type { StudyImage } from '../../data/projects'
import { PictureFrame } from './Picture'
import styles from './Carousel.module.css'

type CarouselProps = {
  images: StudyImage[]
  /** What the pictures show, for screen readers */
  label: string
}

/**
 * Pictures in a row. It is a normal list that scrolls sideways, so swiping is the
 * browser's own work. The buttons and arrow keys only scroll that list.
 */
export function Carousel({ images, label }: CarouselProps) {
  const row = useRef<HTMLUListElement>(null)
  const [current, setCurrent] = useState(0)

  /** How far the row has to scroll to put a slide in the middle */
  function scrollLeftFor(slide: HTMLElement) {
    return slide.offsetLeft - (row.current!.clientWidth - slide.offsetWidth) / 2
  }

  function goTo(index: number) {
    const slide = row.current?.children[index] as HTMLElement | undefined
    if (slide) row.current!.scrollTo({ left: scrollLeftFor(slide) })
  }

  /** The scrolling decides which slide is current, however it was moved */
  function handleScroll() {
    const { scrollLeft, scrollWidth, clientWidth, children } = row.current!
    const furthest = scrollWidth - clientWidth
    const distances = Array.from(children, (slide) => {
      // The first and last can't reach the middle, so use where they do stop
      const stop = Math.min(furthest, Math.max(0, scrollLeftFor(slide as HTMLElement)))
      return Math.abs(stop - scrollLeft)
    })
    setCurrent(distances.indexOf(Math.min(...distances)))
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    goTo(current + step)
  }

  return (
    // The arrow keys also work while a button inside has the focus
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      className={styles.carousel}
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      {/* tabIndex 0, so the keyboard can reach it on phones, where there are no buttons */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <ul ref={row} className={styles.row} tabIndex={0} aria-label="Slides" onScroll={handleScroll}>
        {images.map((image, index) => (
          <li
            key={image.alt}
            className={`${styles.slide} ${index === current ? styles.current : ''}`}
          >
            <PictureFrame image={image} />
          </li>
        ))}
      </ul>

      <div className={styles.controls}>
        {/* Read aloud when the slide changes */}
        <div className={styles.status} aria-live="polite">
          <p className={styles.caption}>{images[current].caption}</p>
          <p className={styles.count}>
            {current + 1} of {images.length}
          </p>
        </div>
        <div className={styles.buttons}>
          <IconButton
            icon="arrow-left"
            aria-label="Previous image"
            aria-disabled={current === 0}
            onClick={() => goTo(current - 1)}
          />
          <IconButton
            icon="arrow-right"
            aria-label="Next image"
            aria-disabled={current === images.length - 1}
            onClick={() => goTo(current + 1)}
          />
        </div>
      </div>
    </section>
  )
}
