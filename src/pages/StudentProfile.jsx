import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import TopBar from '../components/layout/TopBar'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'
import { useStudents } from '../hooks/useStudents'
import { useEvents } from '../hooks/useEvents'
import { useBannedStudents } from '../hooks/useBannedStudents'
import { formatEventDate } from '../utils/dateFormat'
import styles from './StudentProfile.module.css'

export default function StudentProfile() {
  const { studentKey } = useParams()
  const { byKey, loading } = useStudents()
  const { events } = useEvents()
  const { isBanned } = useBannedStudents()

  const student = byKey.get(studentKey)
  const banned =
    student &&
    isBanned({ name: student.studentName, studentId: student.studentId })

  const eventsById = useMemo(() => {
    const m = new Map()
    for (const e of events) m.set(e.id, e)
    return m
  }, [events])

  const history = useMemo(() => {
    if (!student) return []
    return student.records
      .map((r) => {
        const ev = eventsById.get(r.eventId)
        return {
          eventId: r.eventId,
          name: ev?.name || 'Unknown event',
          date: ev?.date || '',
          status: r.status,
        }
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  }, [student, eventsById])

  const stats = useMemo(() => {
    if (!student) return { registered: 0, attended: 0, noShows: 0 }
    let attended = 0
    let noShows = 0
    for (const r of student.records) {
      if (r.status === 'present') attended += 1
      else if (r.status === 'absent') noShows += 1
    }
    return { registered: student.records.length, attended, noShows }
  }, [student])

  if (loading) {
    return (
      <div className={styles.centered}>
        <Spinner size={26} />
      </div>
    )
  }

  if (!student) {
    return (
      <>
        <Link to="/dashboard" className={styles.back}>
          ← Back to events
        </Link>
        <EmptyState
          icon={<span />}
          heading="No record for this student"
          subtext="Students appear here once their attendance is marked in an event."
        />
      </>
    )
  }

  return (
    <>
      <Link to="/dashboard" className={styles.back}>
        ← Back to events
      </Link>

      <TopBar
        title={student.studentName}
        subtitle={student.studentId || undefined}
      />

      {banned && (
        <div className={styles.bannedBanner} role="alert">
          This student is on the banned list.
        </div>
      )}

      <div className={styles.statsRow}>
        <StatCard label="Events Registered" value={stats.registered} />
        <StatCard label="Events Attended" value={stats.attended} variant="present" />
        <StatCard label="No-Shows" value={stats.noShows} variant="absent" />
      </div>

      <div className={styles.card}>
        <h3 className={styles.sectionTitle}>Participation History</h3>
        {history.length === 0 ? (
          <p className={styles.muted}>No attendance records yet.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.eventId}>
                  <td>
                    <Link to={`/events/${h.eventId}`} className={styles.eventLink}>
                      {h.name}
                    </Link>
                  </td>
                  <td className={styles.muted}>{formatEventDate(h.date) || '—'}</td>
                  <td>
                    <Badge variant={h.status === 'present' ? 'present' : 'absent'}>
                      {h.status === 'present' ? 'Present' : 'Absent'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

function StatCard({ label, value, variant }) {
  return (
    <div className={styles.statCard}>
      <span className={`${styles.statValue} ${variant ? styles[variant] : ''}`}>
        {value}
      </span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}
