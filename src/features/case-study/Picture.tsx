import type { StudyImage } from '../../data/projects'
import styles from './Picture.module.css'

/** The picture itself, or an empty slot with its file name while it is still to be made */
export function PictureFrame({ image, eager = false }: { image: StudyImage; eager?: boolean }) {
  const { src, width, height, alt } = image
  if (src === null) {
    return (
      <div className={styles.empty} style={{ aspectRatio: `${width} / ${height}` }}>
        {alt}
      </div>
    )
  }
  return (
    <img
      className={styles.image}
      src={src}
      width={width}
      height={height}
      alt={alt}
      // Lazy pictures load only when you scroll near them
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
    />
  )
}

/** A picture with its caption */
export function Picture({ image, eager }: { image: StudyImage; eager?: boolean }) {
  return (
    <figure className={styles.picture}>
      <PictureFrame image={image} eager={eager} />
      {image.caption && <figcaption className={styles.caption}>{image.caption}</figcaption>}
    </figure>
  )
}
