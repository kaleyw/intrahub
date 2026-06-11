import { useAuthContext } from '../contexts/AuthContext'

/**
 * Convenience hook re-exporting the auth context.
 * Returns { user, isAdmin, loading, signIn, signOut }.
 */
export function useAuth() {
  return useAuthContext()
}
