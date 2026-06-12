import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase'

const AuthContext = createContext(null)

/** Rejects if a promise doesn't settle within `ms` milliseconds. */
function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error(`${label} timed out after ${ms}ms`)),
        ms
      )
    ),
  ])
}

/**
 * Checks whether an email exists in the Firestore `admins` collection.
 * Document IDs in the admins collection are the admin email addresses.
 * Wrapped in a timeout so a hung Firestore connection can't freeze the app.
 */
async function checkAdminAccess(email) {
  if (!email) return false
  const snap = await withTimeout(
    getDoc(doc(db, 'admins', email)),
    10000,
    'Firestore admin check'
  )
  return snap.exists()
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const admin = await checkAdminAccess(firebaseUser.email)
          setUser(firebaseUser)
          setIsAdmin(admin)
        } else {
          setUser(null)
          setIsAdmin(false)
        }
      } catch (err) {
        // Firestore read failed (rules, missing DB, network). Treat as
        // non-admin rather than hanging on the loading screen forever.
        console.error('[Auth] admin check failed:', err)
        setUser(firebaseUser ?? null)
        setIsAdmin(false)
      } finally {
        setLoading(false)
      }
    })
    return unsubscribe
  }, [])

  async function signIn() {
    await signInWithPopup(auth, googleProvider)
    // onAuthStateChanged handles the rest (user + admin check)
  }

  async function signOut() {
    await firebaseSignOut(auth)
  }

  const value = { user, isAdmin, loading, signIn, signOut }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (ctx === null) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return ctx
}
