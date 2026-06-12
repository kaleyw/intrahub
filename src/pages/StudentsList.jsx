import { Link } from 'react-router-dom'
import TopBar from '../components/layout/TopBar'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'
import Badge from '../components/common/Badge'
import { useStudents } from '../hooks/useStudents'
import { useBannedStudents } from '../hooks/useBannedStudents'
import styles from './StudentsList.module.css'

/** Alphabetical roster of all students with an attendance record. */
export default function StudentsList() {
  const { students, loading } = useStudents()
  const { isBanned } = useBannedStudents()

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
            const banned = isBanned({
              name: s.studentName,
              studentId: s.studentId,
            })
            return (
              <Link
                key={s.studentKey}
                to={`/students/${s.studentKey}`}
                className={`${styles.row} ${banned ? styles.bannedRow : ''}`}
              >
                <span className={`${styles.avatar} ${banned ? styles.bannedAvatar : ''}`}>
                  {initial}
                </span>
                <div className={styles.info}>
                  <span className={styles.nameLine}>
                    <span className={styles.name}>{s.studentName}</span>
                    {banned && <Badge variant="banned">Banned</Badge>}
                  </span>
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
