import Badge from '../common/Badge'
import Button from '../common/Button'
import CapacityBar from '../common/CapacityBar'
import Spinner from '../common/Spinner'
import { formatEventDateTime } from '../../utils/dateFormat'
import styles from './EventHeader.module.css'

const FORMAT_LABELS = {
  solo: 'Solo',
  partner: '2-Person',
  team: 'Team',
}

/**
 * Event detail header card: name, status, date/time, capacity bar, and the
 * Refresh / Export / Edit actions. `filled` is the live signed-up count.
 */
export default function EventHeader({
  event,
  filled = null,
  onRefresh,
  refreshing = false,
  onExport,
  onEdit,
  showRefresh = true,
}) {
  const isCancelled = event.status === 'cancelled'
  const isFull = typeof filled === 'number' && filled >= event.capacity
  const statusVariant = isCancelled ? 'cancelled' : isFull ? 'full' : 'open'
  const statusLabel = isCancelled ? 'Cancelled' : isFull ? 'Full' : 'Open'

  return (
    <div className={styles.header}>
      <div className={styles.top}>
        <div className={styles.titleBlock}>
          <div className={styles.nameRow}>
            <h2 className={styles.name}>{event.name}</h2>
            <Badge variant={statusVariant}>{statusLabel}</Badge>
          </div>
          <p className={styles.meta}>
            <span className={styles.sport}>{event.sport}</span>
            {event.sportFormat && (
              <span className={styles.dot}> · {FORMAT_LABELS[event.sportFormat]}</span>
            )}
            <span className={styles.dot}> · {formatEventDateTime(event.date, event.time)}</span>
          </p>
        </div>

        <div className={styles.actions}>
          {showRefresh && (
            <Button
              variant="secondary"
              onClick={onRefresh}
              disabled={refreshing}
            >
              {refreshing ? <Spinner size={14} /> : <RefreshIcon />}
              Refresh
            </Button>
          )}
          {onExport && (
            <Button variant="secondary" onClick={onExport}>
              Export
            </Button>
          )}
          {onEdit && (
            <Button variant="secondary" onClick={onEdit}>
              Edit
            </Button>
          )}
        </div>
      </div>

      <div className={styles.capacity}>
        <CapacityBar filled={filled} capacity={event.capacity} />
      </div>

      {event.description && <p className={styles.description}>{event.description}</p>}
    </div>
  )
}

function RefreshIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 12a9 9 0 1 1-2.64-6.36M21 4v5h-5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
