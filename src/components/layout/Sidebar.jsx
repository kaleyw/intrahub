import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useEvents } from '../../hooks/useEvents'
import { useStudents } from '../../hooks/useStudents'
import styles from './Sidebar.module.css'

/**
 * Persistent left navigation. Events section lists upcoming (bold) then past
 * (muted) events. Students section lists everyone with an attendance record,
 * alphabetically — both live from Firestore.
 */
export default function Sidebar({ isOpen, onClose }) {
  const { user, signOut } = useAuth()
  const { upcoming, past } = useEvents()
  const { students } = useStudents()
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
          end
          className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`
          }
        >
          Events
        </NavLink>

        {(upcoming.length > 0 || past.length > 0) && (
          <div className={styles.eventList}>
            {upcoming.map((ev) => (
              <NavLink
                key={ev.id}
                to={`/events/${ev.id}`}
                onClick={onClose}
                className={({ isActive }) =>
                  `${styles.eventLink} ${isActive ? styles.active : ''}`
                }
              >
                {ev.name}
              </NavLink>
            ))}
            {past.map((ev) => (
              <NavLink
                key={ev.id}
                to={`/events/${ev.id}`}
                onClick={onClose}
                className={({ isActive }) =>
                  `${styles.eventLink} ${styles.eventLinkMuted} ${
                    isActive ? styles.active : ''
                  }`
                }
              >
                {ev.name}
              </NavLink>
            ))}
          </div>
        )}

        <NavLink
          to="/students"
          onClick={onClose}
          className={({ isActive }) =>
            `${styles.navItem} ${styles.studentsNav} ${
              isActive ? styles.active : ''
            }`
          }
        >
          Students
          {students.length > 0 && (
            <span className={styles.navCount}>{students.length}</span>
          )}
        </NavLink>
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
