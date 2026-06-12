import styles from './EmptyState.module.css'

/**
 * Centered empty state: icon + heading + subtext + optional CTA.
 * `icon` defaults to a calendar glyph; pass any SVG node to override.
 */
export default function EmptyState({ icon, heading, subtext, action }) {
  return (
    <div className={styles.empty}>
      <div className={styles.icon}>{icon || <CalendarIcon />}</div>
      <h3 className={styles.heading}>{heading}</h3>
      {subtext && <p className={styles.subtext}>{subtext}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}

function CalendarIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="5"
        width="18"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3 9h18M8 3v4M16 3v4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
