import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase'

const AuthContext = createContext(null)

/**
 * Checks whether an email exists in the Firestore `admins` collection.
 * Document IDs in the admins collection are the admin email addresses.
 */
async function checkAdminAccess(email) {
  if (!email) return false
  const snap = await getDoc(doc(db, 'admins', email))
  return snap.exists()
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const admin = await checkAdminAccess(firebaseUser.email)
        setUser(firebaseUser)
        setIsAdmin(admin)
      } else {
        setUser(null)
        setIsAdmin(false)
      }
      setLoading(false)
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
