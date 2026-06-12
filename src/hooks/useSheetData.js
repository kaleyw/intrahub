import { useCallback, useEffect, useState } from 'react'
import { fetchSheetValues, parseSheetRows } from '../services/sheetsApi'

/**
 * Fetches and parses an event's signup data from Google Sheets.
 * Fetch is manual (on mount + Refresh button) — no polling, to respect API
 * rate limits. Requires event.sheetId, event.columnMap, and an API key.
 *
 * Returns { students, loading, error, refresh, canFetch }.
 */
export function useSheetData(event, apiKey) {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sheetId = event?.sheetId
  const sheetTab = event?.sheetTab
  // Serialize the column map so the effect doesn't refire on every snapshot
  // (object identity changes even when the mapping is unchanged).
  const mapKey = event?.columnMap ? JSON.stringify(event.columnMap) : ''
  const canFetch = Boolean(sheetId && apiKey && mapKey)

  const load = useCallback(async () => {
    if (!sheetId || !apiKey || !mapKey) return
    setLoading(true)
    setError('')
    try {
      const rows = await fetchSheetValues(sheetId, sheetTab, apiKey)
      setStudents(parseSheetRows(rows, JSON.parse(mapKey)))
    } catch (e) {
      setError(e.message || 'Could not load signup data.')
      setStudents([])
    } finally {
      setLoading(false)
    }
  }, [sheetId, sheetTab, apiKey, mapKey])

  useEffect(() => {
    load()
  }, [load])

  return { students, loading, error, refresh: load, canFetch }
}
