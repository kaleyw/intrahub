/**
 * Many students type a negative answer ("No", "N/A", "nah", "none"...) in the
 * song field instead of leaving it blank. Treat those as "no song" so they
 * don't render as a suggestion (or show the ♪ symbol).
 */

const NEGATIVE = new Set([
  'no',
  'nope',
  'nop',
  'nah',
  'naw',
  'none',
  'n/a',
  'na',
  'nil',
  'nothing',
  'no songs',
  'no song',
  'no thanks',
  'no thank you',
  'not really',
  'idk',
  'i dont know',
  "i don't know",
  '-',
  '--',
  '—',
  'x',
])

/** True if the value is a genuine song suggestion (not blank or a negative). */
export function isRealSong(value) {
  if (!value) return false
  const v = value
    .trim()
    .toLowerCase()
    .replace(/[.!?\s]+$/g, '') // strip trailing punctuation/space
  if (!v) return false
  return !NEGATIVE.has(v)
}
