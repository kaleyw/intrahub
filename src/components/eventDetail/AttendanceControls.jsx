import styles from './AttendanceControls.module.css'

/**
 * Present / Absent toggle buttons for one student. Clicking the active state
 * again resets to pending. `onSet(status)` persists to Firestore.
 */
export default function AttendanceControls({ status = 'pending', onSet }) {
  return (
    <div className={styles.controls}>
      <button
        className={`${styles.btn} ${styles.here} ${
          status === 'present' ? styles.hereActive : ''
        }`}
        onClick={() => onSet(status === 'present' ? 'pending' : 'present')}
        aria-pressed={status === 'present'}
      >
        ✓ Here
      </button>
      <button
        className={`${styles.btn} ${styles.absent} ${
          status === 'absent' ? styles.absentActive : ''
        }`}
        onClick={() => onSet(status === 'absent' ? 'pending' : 'absent')}
        aria-pressed={status === 'absent'}
      >
        ✗ Absent
      </button>
    </div>
  )
}
