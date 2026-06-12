import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../firebase'

/**
 * Real-time attendance for one event. Returns a Map keyed by studentKey so
 * rows can look up their status in O(1). Updates push live across all admins.
 */
export function useAttendance(eventId) {
  const [records, setRecords] = useState(new Map())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!eventId) return undefined
    setLoading(true)
    const q = query(collection(db, 'attendance'), where('eventId', '==', eventId))
    const unsub = onSnapshot(
      q,
      (snap) => {
        const m = new Map()
        snap.forEach((d) => {
          const data = d.data()
          m.set(data.studentKey, data)
        })
        setRecords(m)
        setLoading(false)
      },
      (err) => {
        console.error('[useAttendance] snapshot error:', err)
        setLoading(false)
      }
    )
    return unsub
  }, [eventId])

  return { records, loading }
}

/**
 * Real-time subscription to the entire attendance collection. Used to build
 * the sidebar student list and student profiles. Returns a flat array.
 */
export function useAllAttendance() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'attendance'),
      (snap) => {
        setRecords(snap.docs.map((d) => d.data()))
        setLoading(false)
      },
      (err) => {
        console.error('[useAllAttendance] snapshot error:', err)
        setLoading(false)
      }
    )
    return unsub
  }, [])

  return { records, loading }
}
