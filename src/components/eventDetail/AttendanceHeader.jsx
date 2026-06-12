import styles from './AttendanceHeader.module.css'

/**
 * Running attendance totals, reactive to live Firestore updates. Present and
 * Absent include walk-ins; Pending is passed explicitly (sheet signups not yet
 * marked), falling back to a derived value when omitted.
 */
export default function AttendanceHeader({ signedUp, present, absent, pending }) {
  const pendingValue =
    pending != null ? pending : Math.max(0, signedUp - present - absent)
  return (
    <div className={styles.header}>
      <Stat label="Signed Up" value={signedUp} />
      <Stat label="Present" value={present} variant="present" />
      <Stat label="Absent" value={absent} variant="absent" />
      <Stat label="Pending" value={pendingValue} variant="pending" />
    </div>
  )
}

function Stat({ label, value, variant }) {
  return (
    <div className={styles.stat}>
      <span className={`${styles.value} ${variant ? styles[variant] : ''}`}>
        {value}
      </span>
      <span className={styles.label}>{label}</span>
    </div>
  )
}
