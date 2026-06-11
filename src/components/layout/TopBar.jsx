import styles from './TopBar.module.css'

/**
 * Reusable page header. Each page renders its own TopBar with a title on the
 * left and optional action buttons (New Event, Refresh, Export...) on the right.
 */
export default function TopBar({ title, subtitle, actions }) {
  return (
    <header className={styles.topbar}>
      <div className={styles.titleBlock}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  )
}
