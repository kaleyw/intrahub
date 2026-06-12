import Badge from '../common/Badge'
import { isRealSong } from '../../utils/song'
import styles from './StudentRow.module.css'

/**
 * One student signup row. Composable across tabs:
 * - `partnerSlot` renders partner info (plain text in Phase 3, badges in Phase 4)
 * - `actionSlot` renders attendance buttons (Phase 5)
 * - `banned` / `duplicate` toggle warning badges
 */
export default function StudentRow({
  student,
  banned = false,
  duplicate = false,
  partnerSlot,
  actionSlot,
  showId = true,
  showSong = true,
  walkIn = false,
}) {
  const defaultPartner = student.partner ? (
    <span className={styles.partner}>
      Partner: <span className={styles.partnerName}>{student.partner}</span>
    </span>
  ) : null

  return (
    <div className={`${styles.row} ${banned ? styles.bannedRow : ''}`}>
      <div className={styles.main}>
        <div className={styles.nameLine}>
          <span className={styles.name}>{student.name}</span>
          {walkIn && <Badge variant="pending">Walk-in</Badge>}
          {banned && <Badge variant="banned">Banned</Badge>}
          {duplicate && (
            <Badge
              variant="duplicate"
              title="Another signup has the same name — verify they aren't the same person."
            >
              Possible duplicate
            </Badge>
          )}
        </div>

        {showId && student.studentId && (
          <span className={styles.id}>{student.studentId}</span>
        )}

        {partnerSlot !== undefined ? partnerSlot : defaultPartner}

        {showSong && isRealSong(student.song) && (
          <p className={styles.song}>♪ {student.song}</p>
        )}
      </div>

      {actionSlot && <div className={styles.actions}>{actionSlot}</div>}
    </div>
  )
}
