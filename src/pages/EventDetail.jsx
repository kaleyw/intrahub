import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import TabBar from '../components/common/TabBar'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import InlineError from '../components/common/InlineError'
import SkeletonRow from '../components/common/SkeletonRow'
import Spinner from '../components/common/Spinner'
import EventHeader from '../components/eventDetail/EventHeader'
import StudentRow from '../components/eventDetail/StudentRow'
import PartnerBadge from '../components/eventDetail/PartnerBadge'
import SongList from '../components/eventDetail/SongList'
import ColumnMappingPanel from '../components/eventDetail/ColumnMappingPanel'
import NewEventModal from '../components/events/NewEventModal'
import { useEvents } from '../hooks/useEvents'
import { useSettings } from '../hooks/useSettings'
import { useSheetData } from '../hooks/useSheetData'
import { updateEvent } from '../services/firestore'
import { matchPartners } from '../utils/partnerMatching'
import styles from './EventDetail.module.css'

/** Normalizes a name for duplicate detection. */
function normName(s) {
  return (s || '').trim().toLowerCase()
}

export default function EventDetail() {
  const { id } = useParams()
  const { events, loading: eventsLoading } = useEvents()
  const { apiKey } = useSettings()

  const event = events.find((e) => e.id === id)

  const [tab, setTab] = useState('students')
  const [editing, setEditing] = useState(false)
  const [remapping, setRemapping] = useState(false)

  const { students, loading, error, refresh } = useSheetData(event, apiKey)

  // Annotate students with partner-matching info for the current sport format.
  const matched = useMemo(
    () => matchPartners(students, event?.sportFormat || 'solo'),
    [students, event?.sportFormat]
  )

  // Count normalized names to flag possible duplicate signups.
  const dupNames = useMemo(() => {
    const counts = new Map()
    for (const s of students) {
      const k = normName(s.name)
      counts.set(k, (counts.get(k) || 0) + 1)
    }
    return counts
  }, [students])

  if (eventsLoading && !event) {
    return (
      <div className={styles.centered}>
        <Spinner size={26} />
      </div>
    )
  }

  if (!event) {
    return (
      <>
        <Link to="/dashboard" className={styles.back}>
          ← Back to events
        </Link>
        <EmptyState
          heading="Event not found"
          subtext="This event may have been deleted."
          action={
            <Link to="/dashboard">
              <Button>Back to dashboard</Button>
            </Link>
          }
        />
      </>
    )
  }

  const hasMapping = Boolean(event.columnMap)
  const showMapper = !hasMapping || remapping

  return (
    <>
      <Link to="/dashboard" className={styles.back}>
        ← Back to events
      </Link>

      <EventHeader
        event={event}
        filled={hasMapping ? students.length : null}
        onRefresh={refresh}
        refreshing={loading}
        onEdit={() => setEditing(true)}
        showRefresh={hasMapping}
      />

      <TabBar
        tabs={[
          { key: 'students', label: 'Students' },
          { key: 'attendance', label: 'Attendance' },
          { key: 'songs', label: 'Song Suggestions' },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'students' && (
        <div>
          {!event.sheetId ? (
            <EmptyState
              heading="No Google Sheet connected"
              subtext="Edit this event to add a Sheet ID, then map its columns."
              action={<Button onClick={() => setEditing(true)}>Edit event</Button>}
            />
          ) : showMapper ? (
            <ColumnMappingPanel
              event={event}
              apiKey={apiKey}
              onSaved={() => setRemapping(false)}
              onCancel={hasMapping ? () => setRemapping(false) : undefined}
            />
          ) : (
            <div className={styles.card}>
              <div className={styles.cardHead}>
                <span className={styles.count}>
                  {loading ? 'Loading…' : `${students.length} signed up`}
                </span>
                <Button variant="ghost" onClick={() => setRemapping(true)}>
                  Edit column mapping
                </Button>
              </div>

              {loading ? (
                <SkeletonRow rows={6} />
              ) : error ? (
                <InlineError message={error} onRetry={refresh} />
              ) : students.length === 0 ? (
                <EmptyState
                  heading="No signups yet"
                  subtext="Data appears here once students complete the Google Form."
                />
              ) : (
                <div>
                  {matched.map((s, i) => (
                    <StudentRow
                      key={s.studentId || `${normName(s.name)}-${i}`}
                      student={s}
                      duplicate={dupNames.get(normName(s.name)) > 1}
                      partnerSlot={
                        <PartnerBadge
                          student={s}
                          sportFormat={event.sportFormat}
                        />
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'attendance' && (
        <div className={styles.card}>
          <EmptyState
            heading="Attendance arrives in Phase 5"
            subtext="You'll mark students present/absent here with live sync across admins."
          />
        </div>
      )}

      {tab === 'songs' && (
        <div className={styles.card}>
          {!hasMapping ? (
            <EmptyState
              icon={<span />}
              heading="Connect the Sheet first"
              subtext="Map this event's columns in the Students tab to see song suggestions."
            />
          ) : loading ? (
            <SkeletonRow rows={5} />
          ) : error ? (
            <InlineError message={error} onRetry={refresh} />
          ) : (
            <SongList students={students} />
          )}
        </div>
      )}

      <NewEventModal
        isOpen={editing}
        onClose={() => setEditing(false)}
        onSubmit={(payload) => updateEvent(event.id, payload)}
        event={event}
      />
    </>
  )
}
