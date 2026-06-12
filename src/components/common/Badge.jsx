import styles from './Badge.module.css'

/**
 * Pill-shaped status badge.
 * variant: 'open' | 'full' | 'cancelled' | 'present' | 'absent' | 'pending'
 *        | 'banned' | 'confirmed' | 'unconfirmed' | 'duplicate'
 */
export default function Badge({ variant = 'pending', children, title }) {
  return (
    <span className={`${styles.badge} ${styles[variant]}`} title={title}>
      {children}
    </span>
  )
}
