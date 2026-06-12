import { useEffect, useState } from 'react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import { resetYear } from '../../services/firestore'
import styles from './YearResetModal.module.css'

/**
 * Two-step Year Reset confirmation. Step 1 warns; step 2 requires typing
 * RESET. An optional checkbox also clears the banned list. Clears events and
 * attendance; preserves settings (API key) and — unless checked — banned list.
 */
export default function YearResetModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1)
  const [confirmText, setConfirmText] = useState('')
  const [clearBanned, setClearBanned] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setStep(1)
      setConfirmText('')
      setClearBanned(false)
      setProcessing(false)
      setError('')
    }
  }, [isOpen])

  async function handleReset() {
    if (confirmText !== 'RESET') return
    setProcessing(true)
    setError('')
    try {
      await resetYear(clearBanned)
      onClose()
    } catch (e) {
      console.error('[YearReset] failed:', e)
      setError('Reset failed. Please try again.')
      setProcessing(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reset Year"
      danger
      footer={
        step === 1 ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => setStep(2)}>
              I understand, continue
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleReset}
              disabled={confirmText !== 'RESET'}
              loading={processing}
            >
              Reset Year
            </Button>
          </>
        )
      }
    >
      {step === 1 ? (
        <>
          <p className={styles.warn}>
            This permanently deletes <strong>all events</strong> and{' '}
            <strong>all attendance records</strong> for every admin. It cannot
            be undone.
          </p>
          <p className={styles.keepNote}>
            Your Google Sheets API key and connection settings are kept. The
            banned students list is kept unless you choose otherwise on the next
            step. Your Google Sheets themselves are never touched.
          </p>
        </>
      ) : (
        <>
          <p className={styles.warn}>
            Type <strong>RESET</strong> to permanently delete all events and
            attendance.
          </p>
          <input
            className={styles.input}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="RESET"
            autoFocus
            autoComplete="off"
          />
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={clearBanned}
              onChange={(e) => setClearBanned(e.target.checked)}
            />
            Also clear the banned students list
          </label>
          {error && <p className={styles.error}>{error}</p>}
        </>
      )}
    </Modal>
  )
}
