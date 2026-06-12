import { useMemo } from 'react'
import { useAllAttendance } from './useAttendance'

/**
 * Derives the roster of students from attendance records (our single source
 * of per-student data, per the project's architecture). Each student appears
 * once they've been marked present/absent in any event.
 *
 * Returns { students: sorted[], byKey: Map, loading }.
 * Each student: { studentKey, studentName, studentId, records: [] }.
 */
export function useStudents() {
  const { records, loading } = useAllAttendance()

  const { students, byKey } = useMemo(() => {
    const map = new Map()
    for (const r of records) {
      if (!r.studentKey) continue
      let entry = map.get(r.studentKey)
      if (!entry) {
        entry = {
          studentKey: r.studentKey,
          studentName: r.studentName || r.studentKey,
          studentId: r.studentId || null,
          records: [],
        }
        map.set(r.studentKey, entry)
      }
      // Keep the most recent display name / id if present.
      if (r.studentName) entry.studentName = r.studentName
      if (r.studentId) entry.studentId = r.studentId
      entry.records.push(r)
    }
    const list = Array.from(map.values()).sort((a, b) =>
      a.studentName.localeCompare(b.studentName)
    )
    return { students: list, byKey: map }
  }, [records])

  return { students, byKey, loading }
}
