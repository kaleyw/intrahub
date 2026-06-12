/**
 * Google Sheets API v4 read access via API key (no OAuth — read-only).
 * The target spreadsheet must be shared "Anyone with the link -> Viewer",
 * otherwise the API returns 403 even with a valid key.
 */

const BASE = 'https://sheets.googleapis.com/v4/spreadsheets'

/** Builds a URL-encoded A1 range for a tab, quoting the name per A1 rules. */
function rangeFor(sheetTab, suffix = '') {
  const tab = (sheetTab || 'Sheet1').replace(/'/g, "''")
  return encodeURIComponent(`'${tab}'${suffix}`)
}

/** Trim a cell value safely. */
function cell(row, idx) {
  if (idx == null || idx < 0) return ''
  const v = row[idx]
  return typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim()
}

async function request(url) {
  let res
  try {
    res = await fetch(url)
  } catch {
    throw new Error('Network error reaching Google Sheets. Check your connection.')
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body?.error?.message) message = body.error.message
    } catch {
      /* ignore parse error, keep generic message */
    }
    if (res.status === 403) {
      message =
        'Access denied. Make sure the Sheet is shared "Anyone with the link" and the API key is valid.'
    } else if (res.status === 404) {
      message = 'Sheet not found. Check the Sheet ID and tab name.'
    }
    throw new Error(message)
  }
  return res.json()
}

/**
 * Fetches all rows of a tab. Returns a 2D array where row[0] is the header
 * row and rows[1..] are data. Returns [] for an empty sheet.
 */
export async function fetchSheetValues(sheetId, sheetTab, apiKey) {
  if (!sheetId) throw new Error('Missing Sheet ID.')
  if (!apiKey) throw new Error('Missing Google Sheets API key. Add it in Settings → Integrations.')
  const url = `${BASE}/${sheetId}/values/${rangeFor(sheetTab)}?key=${apiKey}`
  const data = await request(url)
  return data.values || []
}

/** Fetches just the header row (row 1) of a tab for the column-mapping UI. */
export async function fetchSheetHeaders(sheetId, sheetTab, apiKey) {
  if (!apiKey) throw new Error('Missing Google Sheets API key. Add it in Settings → Integrations.')
  const url = `${BASE}/${sheetId}/values/${rangeFor(sheetTab, '!1:1')}?key=${apiKey}`
  const data = await request(url)
  return (data.values && data.values[0]) || []
}

/**
 * Parses raw sheet rows into student objects using a column map of 0-based
 * indices: { name, studentId, partner, song }. Rows without a name are skipped.
 */
export function parseSheetRows(rows, columnMap) {
  if (!rows || rows.length < 2 || !columnMap) return []
  return rows
    .slice(1)
    .map((row, i) => ({
      rowIndex: i,
      name: cell(row, columnMap.name),
      studentId: cell(row, columnMap.studentId),
      partner: cell(row, columnMap.partner),
      song: cell(row, columnMap.song),
    }))
    .filter((s) => s.name)
}

/**
 * Best-effort auto-detection of column indices from header text, so the
 * mapping UI starts pre-filled. Returns indices or -1 when not found.
 */
export function guessColumnMap(headers) {
  const lower = headers.map((h) => (h || '').toLowerCase())
  const find = (re) => lower.findIndex((h) => re.test(h))
  const first = (...idxs) => idxs.find((i) => i >= 0) ?? -1
  return {
    name: first(find(/full name/), find(/\bname\b/)),
    studentId: first(find(/student\s*id/), find(/email/), find(/\bid\b/)),
    partner: first(find(/partner/), find(/teammate/)),
    song: first(find(/song/), find(/music/)),
  }
}
