import { useMemo, useState } from 'react'
import TopBar from '../components/layout/TopBar'
import TabBar from '../components/common/TabBar'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import EventGrid from '../components/events/EventGrid'
import NewEventModal from '../components/events/NewEventModal'
import { useEvents } from '../hooks/useEvents'
import { useAuth } from '../hooks/useAuth'
import { useAllAttendance } from '../hooks/useAttendance'
import { useSettings } from '../hooks/useSettings'
import {
  createEvent,
  updateEvent,
  deleteEvent,
  setEventStatus,
} from '../services/firestore'
import { exportAllEventsSummary } from '../services/csvExport'

export default function Dashboard() {
  const { upcoming, past, loading } = useEvents()
  const { user } = useAuth()
  const { records: allAttendance } = useAllAttendance()
  const { apiKey } = useSettings()
  const [tab, setTab] = useState('upcoming')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [exportingAll, setExportingAll] = useState(false)

  // Present/Absent tallies per event from attendance records.
  const countsByEvent = useMemo(() => {
    const m = new Map()
    for (const r of allAttendance) {
      const c = m.get(r.eventId) || { present: 0, absent: 0 }
      if (r.status === 'present') c.present += 1
      else if (r.status === 'absent') c.absent += 1
      m.set(r.eventId, c)
    }
    return m
  }, [allAttendance])

  async function handleExportAll() {
    setExportingAll(true)
    try {
      await exportAllEventsSummary([...upcoming, ...past], countsByEvent, apiKey)
    } catch (e) {
      console.error('[Dashboard] export failed:', e)
    } finally {
      setExportingAll(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(event) {
    setEditing(event)
    setModalOpen(true)
  }

  async function handleSubmit(payload) {
    if (editing) {
      await updateEvent(editing.id, payload)
    } else {
      await createEvent(payload, user?.email || 'unknown')
    }
  }

  async function handleToggleStatus(event) {
    const wasPast = event.status === 'past'
    await setEventStatus(event.id, wasPast ? 'upcoming' : 'past')
  }

  async function handleDelete(event) {
    if (
      window.confirm(
        `Delete "${event.name}"? This removes the event for all admins and cannot be undone.`
      )
    ) {
      await deleteEvent(event.id)
    }
  }

  const list = tab === 'upcoming' ? upcoming : past
  const isEmpty = !loading && list.length === 0

  return (
    <>
      <TopBar
        title="Events"
        actions={
          <>
            <Button
              variant="secondary"
              onClick={handleExportAll}
              loading={exportingAll}
              disabled={upcoming.length + past.length === 0}
            >
              Export all
            </Button>
            <Button onClick={openCreate}>+ New Event</Button>
          </>
        }
      />

      <TabBar
        tabs={[
          { key: 'upcoming', label: 'Upcoming', count: upcoming.length },
          { key: 'past', label: 'Past', count: past.length },
        ]}
        value={tab}
        onChange={setTab}
      />

      {isEmpty ? (
        tab === 'upcoming' ? (
          <EmptyState
            heading="No events yet"
            subtext="Create your first event to get started."
            action={<Button onClick={openCreate}>+ New Event</Button>}
          />
        ) : (
          <EmptyState
            heading="No past events"
            subtext="Events show up here once their date passes or you archive them."
          />
        )
      ) : (
        <EventGrid
          events={list}
          loading={loading}
          muted={tab === 'past'}
          onEdit={openEdit}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
        />
      )}

      <NewEventModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        event={editing}
      />
    </>
  )
}
