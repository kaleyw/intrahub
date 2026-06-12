/**
 * Produces a stable, URL-safe, Firestore-doc-ID-safe key for a student.
 * Prefers the mapped Student ID (e.g. email); falls back to the name slug.
 * Used for attendance document IDs (`{eventId}_{studentKey}`) and the
 * /students/:studentKey route.
 */
export function toStudentKey(studentId, name) {
  const base = (studentId || name || '').trim().toLowerCase()
  return base
    .replace(/[^a-z0-9]+/g, '-') // any non-alphanumeric run -> single dash
    .replace(/^-+|-+$/g, '') // trim leading/trailing dashes
}
