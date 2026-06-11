import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Spinner from '../common/Spinner'

/**
 * Gates routes behind Firebase Auth. While auth state resolves, shows a
 * centered spinner. If no user is signed in, redirects to /login.
 * Admin whitelist enforcement is handled by AdminRoute (nested inside).
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Spinner size={28} />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}
