import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { initializeFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)

// Force long-polling (plain HTTP) instead of the default WebChannel streaming
// transport. WebChannel is frequently blocked by adblockers, privacy
// extensions, VPNs, and school/corporate networks, which makes getDoc() hang
// forever. Long-polling gets through almost any network.
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
})

export const googleProvider = new GoogleAuthProvider()
