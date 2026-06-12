import { useCallback, useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'
import { normalize } from '../utils/partnerMatching'

/**
 * Real-time subscription to the bannedStudents collection. Returns the list
 * plus an `isBanned(student)` predicate that matches by normalized name OR
 * student ID. Shared across all admin sessions instantly.
 */
export function useBannedStudents() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'bannedStudents'),
      (snap) => {
        setList(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('[useBannedStudents] snapshot error:', err)
        setLoading(false)
      }
    )
    return unsub
  }, [])

  const { nameSet, idSet } = useMemo(() => {
    const names = new Set()
    const ids = new Set()
    for (const b of list) {
      if (b.name) names.add(normalize(b.name))
      if (b.studentId) ids.add(normalize(b.studentId))
    }
    return { nameSet: names, idSet: ids }
  }, [list])

  const isBanned = useCallback(
    (student) => {
      if (!student) return false
      if (student.name && nameSet.has(normalize(student.name))) return true
      if (student.studentId && idSet.has(normalize(student.studentId)))
        return true
      return false
    },
    [nameSet, idSet]
  )

  return { list, loading, isBanned }
}
