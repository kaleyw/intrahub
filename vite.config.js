import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Allow Firebase signInWithPopup to communicate with the OAuth popup.
    // Without this, COOP blocks the popup's window.closed/postMessage and
    // signInWithPopup hangs forever.
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
  },
})
