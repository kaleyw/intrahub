import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Badge from '../common/Badge'
import CapacityBar from '../common/CapacityBar'
import { formatEventDateTime } from '../../utils/dateFormat'
import styles from './EventCard.module.css'

/**
 * Event summary card. Whole card navigates to the detail view; the ⋯ overflow
 * menu (Edit / Move / Delete) stops propagation so it doesn't navigate.
 * `filled` is null until Phase 3 wires real signup counts from Sheets.
 */
export default function EventCard({
  event,
  filled = null,
  muted = false,
  onEdit,
  onToggleStatus,
  onDelete,
}) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    function onDocClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [menuOpen])

  const isCancelled = event.status === 'cancelled'
  const isFull = typeof filled === 'number' && filled >= event.capacity
  const statusVariant = isCancelled ? 'cancelled' : isFull ? 'full' : 'open'
  const statusLabel = isCancelled ? 'Cancelled' : isFull ? 'Full' : 'Open'

  function stop(e) {
    e.stopPropagation()
  }

  function runAction(fn) {
    return (e) => {
      e.stopPropagation()
      setMenuOpen(false)
      fn?.(event)
    }
  }

  return (
    <div
      className={`${styles.card} ${muted ? styles.muted : ''}`}
      onClick={() => navigate(`/events/${event.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') navigate(`/events/${event.id}`)
      }}
    >
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h3 className={styles.name}>{event.name}</h3>
          <span className={styles.sport}>{event.sport}</span>
        </div>

        <div className={styles.headerRight}>
          <Badge variant={statusVariant}>{statusLabel}</Badge>
          <div className={styles.menuWrap} ref={menuRef}>
            <button
              className={styles.menuBtn}
              aria-label="Event actions"
              onClick={(e) => {
                stop(e)
                setMenuOpen((o) => !o)
              }}
            >
              ⋯
            </button>
            {menuOpen && (
              <div className={styles.menu} onClick={stop}>
                <button className={styles.menuItem} onClick={runAction(onEdit)}>
                  Edit
                </button>
                <button
                  className={styles.menuItem}
                  onClick={runAction(onToggleStatus)}
                >
                  {muted ? 'Move to Upcoming' : 'Move to Past'}
                </button>
                <button
                  className={`${styles.menuItem} ${styles.danger}`}
                  onClick={runAction(onDelete)}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className={styles.meta}>
        {formatEventDateTime(event.date, event.time)}
      </p>

      <CapacityBar filled={filled} capacity={event.capacity} />
    </div>
  )
}
