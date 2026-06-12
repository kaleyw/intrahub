import { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

/** Local YYYY-MM-DD for "today", used to auto-bucket past events by date. */
function todayISO() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

/**
 * An event belongs in the Past tab if it was manually archived (status
 * "past") or its date has already passed. Cancelled events stay in Upcoming
 * (shown with a Cancelled badge) until their date passes.
 */
function isPast(event, today) {
  if (event.status === 'past') return true
  if (event.status === 'cancelled') return false
  return (event.date || '') < today
}

/** Sort key combining date + time for chronological ordering. */
function sortKey(event) {
  return `${event.date || ''} ${event.time || ''}`
}

/**
 * Real-time subscription to the events collection.
 * Returns grouped lists plus the flat array and loading state.
 */
export function useEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'events'),
      (snap) => {
        setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('[useEvents] snapshot error:', err)
        setLoading(false)
      }
    )
    return unsub
  }, [])

  const { upcoming, past } = useMemo(() => {
    const today = todayISO()
    const up = []
    const pa = []
    for (const ev of events) {
      if (isPast(ev, today)) pa.push(ev)
      else up.push(ev)
    }
    up.sort((a, b) => sortKey(a).localeCompare(sortKey(b))) // soonest first
    pa.sort((a, b) => sortKey(b).localeCompare(sortKey(a))) // most recent first
    return { upcoming: up, past: pa }
  }, [events])

  return { events, upcoming, past, loading }
}
