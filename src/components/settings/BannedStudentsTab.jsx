import { useState } from 'react'
import Button from '../common/Button'
import Badge from '../common/Badge'
import EmptyState from '../common/EmptyState'
import Spinner from '../common/Spinner'
import AddBannedModal from './AddBannedModal'
import { useBannedStudents } from '../../hooks/useBannedStudents'
import { useAuth } from '../../hooks/useAuth'
import { addBannedStudent, removeBannedStudent } from '../../services/firestore'
import { formatTimestamp } from '../../utils/dateFormat'
import styles from './SettingsPanels.module.css'

/** Banned students management: table with add/remove, synced across admins. */
export default function BannedStudentsTab() {
  const { list, loading } = useBannedStudents()
  const { user } = useAuth()
  const [adding, setAdding] = useState(false)

  async function handleRemove(b) {
    const label = b.name || b.studentId
    if (window.confirm(`Remove ${label} from the banned list?`)) {
      await removeBannedStudent(b.id)
    }
  }

  if (loading) {
    return (
      <div className={styles.center}>
        <Spinner size={22} />
      </div>
    )
  }

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <div>
          <h3 className={styles.heading}>Banned Students</h3>
          <p className={styles.desc}>
            Flagged with a red <Badge variant="banned">Banned</Badge> badge
            wherever they appear in signups. Silent to students — visible only
            to admins.
          </p>
        </div>
        <Button variant="danger" onClick={() => setAdding(true)}>
          + Add Student
        </Button>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<span />}
          heading="No banned students"
          subtext="Add a student to flag them across all events."
        />
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Student ID</th>
              <th>Reason</th>
              <th>Date Added</th>
              <th>Added By</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id}>
                <td className={styles.strong}>{b.name || '—'}</td>
                <td>{b.studentId || '—'}</td>
                <td className={styles.muted}>{b.reason || '—'}</td>
                <td className={styles.muted}>{formatTimestamp(b.addedAt) || '—'}</td>
                <td className={styles.muted}>{b.addedBy || '—'}</td>
                <td className={styles.actionCell}>
                  <Button variant="ghost" onClick={() => handleRemove(b)}>
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <AddBannedModal
        isOpen={adding}
        onClose={() => setAdding(false)}
        onSubmit={(data) => addBannedStudent(data, user?.email || 'unknown')}
      />
    </div>
  )
}
