import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import styles from './Sidebar.module.css'

/**
 * Persistent left navigation. In Phase 1 the Events and Students sections
 * are placeholders; they will be populated from Firestore in later phases.
 */
export default function Sidebar({ isOpen, onClose }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  const initial = (user?.displayName || user?.email || '?')
    .charAt(0)
    .toUpperCase()

  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
      {/* Brand */}
      <div className={styles.brand}>
        <span className={styles.logo}>IH</span>
        <span className={styles.wordmark}>IntraHub</span>
      </div>

      {/* Nav */}
      <nav className={styles.nav}>
        <NavLink
          to="/dashboard"
          onClick={onClose}
          className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`
          }
        >
          Events
        </NavLink>

        <div className={styles.sectionLabel}>Students</div>
        <p className={styles.placeholder}>
          No students yet — connect a Google Sheet to see students.
        </p>
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        <div className={styles.userRow}>
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className={styles.avatar}
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className={styles.avatarFallback}>{initial}</span>
          )}
          <div className={styles.userInfo}>
            <span className={styles.userName}>
              {user?.displayName || 'Admin'}
            </span>
            <span className={styles.userEmail}>{user?.email}</span>
          </div>
        </div>

        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `${styles.footerLink} ${isActive ? styles.active : ''}`
          }
        >
          Settings
        </NavLink>
        <button className={styles.footerLink} onClick={handleSignOut}>
          Sign out
        </button>
      </div>
    </aside>
  )
}
