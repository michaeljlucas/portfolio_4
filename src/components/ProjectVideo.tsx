import { useEffect, useRef } from 'react'
import styles from './ProjectVideo.module.css'

type ProjectVideoProps = {
  src: string
  /** Still shown until the video loads */
  poster: string
  paused: boolean
}

/** How much of the video must be on screen before it plays: a quarter */
const VISIBLE_ENOUGH = 0.25

/** Silent, looping and decorative. Plays only while it is on screen. */
export function ProjectVideo({ src, poster, paused }: ProjectVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video || paused) return

    // The browser calls this when the video scrolls into or out of view
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Browsers may refuse to play, to save battery for example. The still stays.
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: VISIBLE_ENOUGH },
    )
    observer.observe(video)

    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [paused])

  return (
    <video
      ref={ref}
      className={styles.video}
      src={src}
      poster={poster}
      width="960"
      height="880"
      // Nothing downloads until it plays
      preload="none"
      muted
      loop
      playsInline
      aria-hidden="true"
    />
  )
}
