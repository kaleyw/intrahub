import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

/**
 * Real-time subscription to the global settings document (settings/global),
 * which holds the shared Google Sheets API key.
 * Returns { apiKey, settings, loading }.
 */
export function useSettings() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', 'global'),
      (snap) => {
        setSettings(snap.exists() ? snap.data() : {})
        setLoading(false)
      },
      (err) => {
        console.error('[useSettings] snapshot error:', err)
        setSettings({})
        setLoading(false)
      }
    )
    return unsub
  }, [])

  return { apiKey: settings?.apiKey || '', settings: settings || {}, loading }
}
