/** Formatting helpers for event dates/times and Firestore timestamps. */

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

/** "2025-03-15" -> "Mar 15, 2025". Returns "" for blank/invalid input. */
export function formatEventDate(dateStr) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return dateStr
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

/** "18:00" -> "6:00 PM". Returns input unchanged if it can't be parsed. */
export function formatEventTime(timeStr) {
  if (!timeStr) return ''
  const [hStr, min] = timeStr.split(':')
  let h = Number(hStr)
  if (Number.isNaN(h)) return timeStr
  const period = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${h}:${min ?? '00'} ${period}`
}

/** "Mar 15, 2025 · 6:00 PM" combined label. */
export function formatEventDateTime(dateStr, timeStr) {
  const d = formatEventDate(dateStr)
  const t = formatEventTime(timeStr)
  return t ? `${d} · ${t}` : d
}

/** Firestore Timestamp (or Date) -> "Mar 15, 2025". */
export function formatTimestamp(ts) {
  if (!ts) return ''
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts)
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}
