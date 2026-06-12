import { useEffect, useState } from 'react'
import Button from '../common/Button'
import Spinner from '../common/Spinner'
import { useSettings } from '../../hooks/useSettings'
import { useAuth } from '../../hooks/useAuth'
import { updateSettings } from '../../services/firestore'
import styles from './SettingsPanels.module.css'

/**
 * Integrations tab: stores the single shared Google Sheets API key in
 * Firestore. The per-event Sheet ID is set on each event itself (when
 * creating or editing it), since every event reads a different form's sheet.
 */
export default function IntegrationsTab() {
  const { apiKey: savedKey, loading } = useSettings()
  const { user } = useAuth()

  const [key, setKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Seed the input once settings load.
  useEffect(() => {
    if (!loading) setKey(savedKey)
  }, [loading, savedKey])

  const dirty = key.trim() !== savedKey

  async function handleSave() {
    setSaving(true)
    setSaved(false)
    try {
      await updateSettings({ apiKey: key.trim() }, user?.email || 'unknown')
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (e) {
      console.error('[Integrations] save failed:', e)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className={styles.center}>
        <Spinner size={22} />
      </div>
    )
  }

  return (
    <div className={styles.panel}>
      <section className={styles.section}>
        <h3 className={styles.heading}>Google Sheets API Key</h3>
        <p className={styles.desc}>
          One read-only key from Google Cloud Console (restricted to the Sheets
          API), shared by all admins and all events. You only set this once.
        </p>
        <p className={styles.desc}>
          Each event connects its <em>own</em> Google Sheet — paste that
          event's Sheet ID when you create or edit the event. Remember to share
          every form's response Sheet as{' '}
          <strong>“Anyone with the link → Viewer,”</strong> or reads will fail.
        </p>

        <div className={styles.keyRow}>
          <input
            className={styles.input}
            type={showKey ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="AIzaSy…"
            autoComplete="off"
            spellCheck="false"
          />
          <Button variant="secondary" onClick={() => setShowKey((s) => !s)}>
            {showKey ? 'Hide' : 'Show'}
          </Button>
          <Button onClick={handleSave} loading={saving} disabled={!dirty}>
            Save
          </Button>
        </div>
        {saved && <p className={styles.success}>Saved ✓</p>}
      </section>
    </div>
  )
}
