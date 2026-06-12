import { Link } from 'react-router-dom'
import TopBar from '../components/layout/TopBar'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'
import { useStudents } from '../hooks/useStudents'
import styles from './StudentsList.module.css'

/** Alphabetical roster of all students with an attendance record. */
export default function StudentsList() {
  const { students, loading } = useStudents()

  if (loading) {
    return (
      <div className={styles.centered}>
        <Spinner size={26} />
      </div>
    )
  }

  return (
    <>
      <TopBar
        title="Students"
        subtitle={
          students.length
            ? `${students.length} student${students.length === 1 ? '' : 's'}`
            : undefined
        }
      />

      {students.length === 0 ? (
        <EmptyState
          icon={<span />}
          heading="No students yet"
          subtext="Students appear here once their attendance is marked in an event."
        />
      ) : (
        <div className={styles.card}>
          {students.map((s) => {
            // An event counts for a student only if they were present.
            const present = s.records.filter((r) => r.status === 'present').length
            const initial = (s.studentName || '?').charAt(0).toUpperCase()
            return (
              <Link
                key={s.studentKey}
                to={`/students/${s.studentKey}`}
                className={styles.row}
              >
                <span className={styles.avatar}>{initial}</span>
                <div className={styles.info}>
                  <span className={styles.name}>{s.studentName}</span>
                  {s.studentId && <span className={styles.id}>{s.studentId}</span>}
                </div>
                <span className={styles.meta}>
                  {present} event{present === 1 ? '' : 's'}
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
