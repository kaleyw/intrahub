import EmptyState from '../common/EmptyState'
import { isRealSong } from '../../utils/song'
import styles from './SongList.module.css'

/**
 * Scrollable list of song suggestions. Rows with a blank song are omitted.
 * Read-only — raw text display per student.
 */
export default function SongList({ students }) {
  const withSongs = students.filter((s) => isRealSong(s.song))

  if (withSongs.length === 0) {
    return (
      <EmptyState
        icon={<MusicIcon />}
        heading="No song suggestions yet"
        subtext="Songs submitted through the form will appear here."
      />
    )
  }

  return (
    <div className={styles.list}>
      {withSongs.map((s, i) => (
        <div key={s.studentId || `${s.name}-${i}`} className={styles.item}>
          <span className={styles.name}>{s.name}</span>
          <p className={styles.song}>{s.song}</p>
        </div>
      ))}
    </div>
  )
}

function MusicIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
