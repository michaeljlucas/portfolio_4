import type { StudyImage } from '../../data/projects'
import styles from './Picture.module.css'

/** The picture itself, or an empty slot with its file name while it is still to be made */
export function PictureFrame({ image, eager = false }: { image: StudyImage; eager?: boolean }) {
  const { src, width, height, alt, phoneSrc, phoneFocus } = image
  if (src === null) {
    return (
      <div className={styles.empty} style={{ aspectRatio: `${width} / ${height}` }}>
        {alt}
      </div>
    )
  }
  return (
    // The browser downloads the first source that fits the screen, or else the img
    <picture className={styles.sources}>
      {phoneSrc && <source media="(max-width: 640px)" srcSet={phoneSrc} />}
      <img
        className={styles.image}
        src={src}
        width={width}
        height={height}
        alt={alt}
        // Only matters where the CSS crops the picture
        style={{ objectPosition: phoneFocus }}
        // Lazy pictures load only when you scroll near them
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
      />
    </picture>
  )
}

type PictureProps = {
  image: StudyImage
  /** The big one at the start. It loads right away, and on phones it reaches both edges and fades out. */
  intro?: boolean
}

/** A picture with its caption */
export function Picture({ image, intro = false }: PictureProps) {
  return (
    <figure className={`${styles.picture} ${intro ? styles.intro : ''}`}>
      <PictureFrame image={image} eager={intro} />
      {image.caption && <figcaption className={styles.caption}>{image.caption}</figcaption>}
    </figure>
  )
}
