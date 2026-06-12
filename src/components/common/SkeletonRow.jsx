import styles from './SkeletonRow.module.css'

/** Pulsing placeholder rows shown while a student table loads. */
export default function SkeletonRow({ rows = 6 }) {
  return (
    <div className={styles.list}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={styles.row}>
          <div className={`${styles.block} ${styles.name}`} />
          <div className={`${styles.block} ${styles.meta}`} />
        </div>
      ))}
    </div>
  )
}
