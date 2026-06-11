import { useAuth } from '../../hooks/useAuth'
import Button from '../common/Button'

/**
 * Enforces the admin whitelist. Assumes a user is already authenticated
 * (wrap inside ProtectedRoute). If the signed-in account is not in the
 * Firestore `admins` collection, renders a full-page Access Denied screen.
 */
export default function AdminRoute({ children }) {
  const { isAdmin, user, signOut } = useAuth()

  if (!isAdmin) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: 'var(--space-6)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <h1
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 'var(--weight-bold)',
              marginBottom: 'var(--space-3)',
            }}
          >
            Access Denied
          </h1>
          <p
            style={{
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-2)',
            }}
          >
            Your account does not have admin access. Contact your intramural
            coordinator.
          </p>
          {user?.email && (
            <p
              style={{
                color: 'var(--color-text-muted)',
                fontSize: 'var(--text-sm)',
                marginBottom: 'var(--space-6)',
              }}
            >
              Signed in as {user.email}
            </p>
          )}
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </div>
    )
  }

  return children
}
