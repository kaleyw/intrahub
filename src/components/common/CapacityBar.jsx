import styles from './CapacityBar.module.css'

/**
 * Visual capacity fill indicator.
 * `filled` may be null when signup data isn't loaded yet (Phase 3 wires real
 * counts from Google Sheets); in that case we show an empty bar.
 */
export default function CapacityBar({ filled, capacity }) {
  const hasCount = typeof filled === 'number'
  const pct = hasCount && capacity > 0
    ? Math.min(100, Math.round((filled / capacity) * 100))
    : 0
  const isFull = hasCount && filled >= capacity

  return (
    <div className={styles.wrap}>
      <div className={styles.labelRow}>
        <span className={styles.count}>
          {hasCount ? `${filled} / ${capacity}` : `Capacity ${capacity}`}
        </span>
        {hasCount && <span className={styles.pct}>{pct}%</span>}
      </div>
      <div className={styles.track}>
        <div
          className={`${styles.fill} ${isFull ? styles.full : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
