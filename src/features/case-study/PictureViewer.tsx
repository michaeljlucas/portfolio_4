import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { IconButton } from '../../components/IconButton'
import { viewer } from '../../config/viewer'
import { createZoom, glideTime } from './createZoom'
import styles from './PictureViewer.module.css'

type PictureViewerProps = {
  src: string
  alt: string
  width: number
  height: number
  /** The picture on the page. This one starts there, and goes back there. */
  origin: RefObject<HTMLImageElement | null>
  onClose: () => void
}

/**
 * One picture over the whole screen, to look at up close. It is a <dialog>, so the browser
 * keeps the keyboard inside, closes it on Escape and returns the focus to the page.
 */
export function PictureViewer({ src, alt, width, height, origin, onClose }: PictureViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const picture = useRef<HTMLImageElement>(null)
  const zoom = useRef<ReturnType<typeof createZoom>>(null)
  const closing = useRef(false)
  const [zoomed, setZoomed] = useState(false)

  /** What would put the big picture exactly over the one on the page */
  function overOrigin() {
    const small = origin.current!.getBoundingClientRect()
    const { offsetWidth } = picture.current!
    const x = small.x + small.width / 2 - stage.current!.clientWidth / 2
    const y = small.y + small.height / 2 - stage.current!.clientHeight / 2
    return `translate(${x}px, ${y}px) scale(${small.width / offsetWidth})`
  }

  async function close() {
    if (closing.current) return
    closing.current = true
    // "forwards" holds the last frame until the dialog is gone
    const timing = { duration: glideTime(), easing: viewer.easing, fill: 'forwards' } as const
    shade.current!.animate({ opacity: 0 }, timing)
    await picture.current!.animate({ transform: overOrigin() }, timing).finished
    // This makes the browser call onClose below
    dialog.current?.close()
  }

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal()
    const timing = { duration: glideTime(), easing: viewer.easing }
    shade.current!.animate({ opacity: [0, 1] }, timing)
    picture.current!.animate({ transform: [overOrigin(), 'none'] }, timing)

    zoom.current = createZoom({
      stage: stage.current!,
      picture: picture.current!,
      onZoom: setZoomed,
      onPressBeside: close,
    })
    return () => zoom.current?.stop()
    // Only once: the picture never changes while it is open
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label={alt}
      // The shade is dark in both themes, so the buttons on it are too
      data-theme="dark"
      onCancel={(event) => {
        // Escape. Go back to the page first, instead of disappearing at once.
        event.preventDefault()
        close()
      }}
      onClose={onClose}
    >
      <div ref={shade} className={styles.shade} />
      <div ref={stage} className={styles.stage}>
        <img
          ref={picture}
          className={`${styles.picture} ${zoomed ? styles.zoomed : ''}`}
          src={src}
          alt={alt}
          width={width}
          height={height}
          style={{ '--shape': width / height } as CSSProperties}
          // Dragging moves the picture, instead of picking up a copy of it
          draggable={false}
        />
      </div>
      <div className={styles.buttons}>
        <IconButton
          icon={zoomed ? 'minus' : 'plus'}
          aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
          onClick={() => zoom.current?.toggle()}
        />
        <IconButton icon="close" aria-label="Close" onClick={close} />
      </div>
    </dialog>
  )
}
