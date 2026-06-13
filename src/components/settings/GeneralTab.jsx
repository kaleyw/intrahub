import { useState } from 'react'
import Button from '../common/Button'
import Spinner from '../common/Spinner'
import { useAdmins } from '../../hooks/useAdmins'
import { useAuth } from '../../hooks/useAuth'
import { addAdmin, removeAdmin } from '../../services/firestore'
import styles from './SettingsPanels.module.css'

/** General settings: the admin whitelist (add / remove approved accounts). */
export default function GeneralTab() {
  const { admins, loading } = useAdmins()
  const { user } = useAuth()
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleAdd(e) {
    e.preventDefault()
    const clean = email.trim().toLowerCase()
    if (!clean || !clean.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await addAdmin(clean, user?.email || 'unknown')
      setEmail('')
    } catch (err) {
      console.error('[General] add admin failed:', err)
      setError('Could not add admin.')
    } finally {
      setSaving(false)
    }
  }

  async function handleRemove(adminEmail) {
    if (window.confirm(`Remove admin access for ${adminEmail}?`)) {
      await removeAdmin(adminEmail)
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
        <h3 className={styles.heading}>Admins</h3>
        <p className={styles.desc}>
          Google accounts allowed to sign in to IntraHub. Anyone not listed here
          is shown an Access Denied screen.
        </p>

        <form className={styles.keyRow} onSubmit={handleAdd}>
          <input
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="newadmin@gmail.com"
            autoComplete="off"
            style={{ flex: 1 }}
          />
          <Button type="submit" loading={saving}>
            Add admin
          </Button>
        </form>
        {error && <p className={styles.error}>{error}</p>}

        <table className={styles.table} style={{ marginTop: 'var(--space-5)' }}>
          <thead>
            <tr>
              <th>Email</th>
              <th>Added By</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.email}>
                <td className={styles.strong}>
                  {a.email}
                  {a.email === user?.email && (
                    <span className={styles.youTag}> (you)</span>
                  )}
                </td>
                <td className={styles.muted}>{a.addedBy || '—'}</td>
                <td className={styles.actionCell}>
                  {a.email !== user?.email && (
                    <Button variant="ghost" onClick={() => handleRemove(a.email)}>
                      Remove
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
