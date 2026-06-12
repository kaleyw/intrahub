import EventCard from './EventCard'
import SkeletonCard from '../common/SkeletonCard'
import styles from './EventGrid.module.css'

/**
 * Responsive grid of event cards (3 cols desktop / 2 tablet / 1 mobile).
 * Shows skeleton placeholders while loading.
 */
export default function EventGrid({
  events,
  loading,
  muted = false,
  onEdit,
  onToggleStatus,
  onDelete,
}) {
  if (loading) {
    return (
      <div className={styles.grid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.grid}>
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          muted={muted}
          onEdit={onEdit}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
