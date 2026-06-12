import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

/** Real-time list of approved admins from the admins collection. */
export function useAdmins() {
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        setAdmins(
          snap.docs
            .map((d) => ({ email: d.id, ...d.data() }))
            .sort((a, b) => a.email.localeCompare(b.email))
        )
        setLoading(false)
      },
      (err) => {
        console.error('[useAdmins] snapshot error:', err)
        setLoading(false)
      }
    )
    return unsub
  }, [])

  return { admins, loading }
}
