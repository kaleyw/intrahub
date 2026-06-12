import { useEffect, useState } from 'react'
import Button from '../common/Button'
import Spinner from '../common/Spinner'
import InlineError from '../common/InlineError'
import { fetchSheetHeaders, guessColumnMap } from '../../services/sheetsApi'
import { setEventSheetConfig } from '../../services/firestore'
import styles from './ColumnMappingPanel.module.css'

const FIELDS = [
  { key: 'name', label: 'Student Name', required: true },
  { key: 'studentId', label: 'Student ID / Email', required: false },
  { key: 'partner', label: 'Preferred Partner', required: false },
  { key: 'song', label: 'Song Suggestion', required: false },
]

/**
 * Fetches the Sheet's header row and lets the admin map each app field to a
 * column. Saves a columnMap of 0-based indices onto the event document.
 */
export default function ColumnMappingPanel({ event, apiKey, onSaved, onCancel }) {
  const [sheetTab, setSheetTab] = useState(event.sheetTab || 'Form Responses 1')
  const [headers, setHeaders] = useState([])
  const [map, setMap] = useState(event.columnMap || null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadHeaders(tab = sheetTab) {
    setLoading(true)
    setError('')
    try {
      const h = await fetchSheetHeaders(event.sheetId, tab, apiKey)
      if (h.length === 0) {
        setError('No header row found. Check the tab name.')
        setHeaders([])
        return
      }
      setHeaders(h)
      // Prefill the mapping: keep an existing saved map, else auto-detect.
      setMap((prev) => prev || guessColumnMap(h))
    } catch (e) {
      setError(e.message || 'Could not read the Sheet headers.')
      setHeaders([])
    } finally {
      setLoading(false)
    }
  }

  // Auto-load headers on mount when we have what we need.
  useEffect(() => {
    if (event.sheetId && apiKey) loadHeaders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setField(key, value) {
    setMap((m) => ({ ...(m || {}), [key]: value }))
  }

  async function handleSave() {
    if (!map || map.name == null || map.name < 0) {
      setError('Please map the Student Name column — it is required.')
      return
    }
    setSaving(true)
    setError('')
    const clean = {
      name: map.name,
      studentId: map.studentId >= 0 ? map.studentId : null,
      partner: map.partner >= 0 ? map.partner : null,
      song: map.song >= 0 ? map.song : null,
    }
    try {
      await setEventSheetConfig(event.id, { columnMap: clean, sheetTab })
      onSaved?.()
    } catch (e) {
      setError(e.message || 'Could not save the mapping.')
      setSaving(false)
    }
  }

  if (!event.sheetId) {
    return (
      <div className={styles.panel}>
        <p className={styles.intro}>
          This event has no Google Sheet connected. Click <strong>Edit</strong>{' '}
          above and add a Sheet ID first.
        </p>
      </div>
    )
  }

  if (!apiKey) {
    return (
      <div className={styles.panel}>
        <p className={styles.intro}>
          No Google Sheets API key set. Add one in{' '}
          <strong>Settings → Integrations</strong> before connecting a sheet.
        </p>
      </div>
    )
  }

  return (
    <div className={styles.panel}>
      <h3 className={styles.heading}>Connect Google Sheet</h3>
      <p className={styles.intro}>
        Map each field to a column from your form responses. We auto-detect
        them — adjust if needed.
      </p>

      <div className={styles.tabRow}>
        <label className={styles.field}>
          <span className={styles.label}>Sheet Tab Name</span>
          <input
            className={styles.input}
            value={sheetTab}
            onChange={(e) => setSheetTab(e.target.value)}
          />
        </label>
        <Button variant="secondary" onClick={() => loadHeaders()} disabled={loading}>
          {loading ? <Spinner size={14} /> : null}
          Load columns
        </Button>
      </div>

      {error && (
        <div className={styles.errorWrap}>
          <InlineError message={error} onRetry={() => loadHeaders()} />
        </div>
      )}

      {headers.length > 0 && (
        <>
          <div className={styles.fields}>
            {FIELDS.map((f) => (
              <label key={f.key} className={styles.field}>
                <span className={styles.label}>
                  {f.label}
                  {f.required && <span className={styles.req}> *</span>}
                </span>
                <select
                  className={styles.input}
                  value={map?.[f.key] ?? -1}
                  onChange={(e) => setField(f.key, Number(e.target.value))}
                >
                  {!f.required && <option value={-1}>— None —</option>}
                  {headers.map((h, i) => (
                    <option key={i} value={i}>
                      {h || `Column ${i + 1}`}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <div className={styles.footer}>
            {onCancel && (
              <Button variant="secondary" onClick={onCancel} disabled={saving}>
                Cancel
              </Button>
            )}
            <Button onClick={handleSave} loading={saving}>
              Save mapping
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
