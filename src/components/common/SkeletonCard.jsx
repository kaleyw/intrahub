import styles from './SkeletonCard.module.css'

/** Pulsing placeholder matching EventCard dimensions, shown while loading. */
export default function SkeletonCard() {
  return (
    <div className={styles.card}>
      <div className={styles.row}>
        <div className={`${styles.block} ${styles.title}`} />
        <div className={`${styles.block} ${styles.badge}`} />
      </div>
      <div className={`${styles.block} ${styles.meta}`} />
      <div className={`${styles.block} ${styles.bar}`} />
    </div>
  )
}
