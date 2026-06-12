import { useEffect, useState } from 'react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import modalStyles from '../events/NewEventModal.module.css'

/**
 * Adds a student to the banned list. At least one of Name / Student ID is
 * required (ban matching checks either).
 */
export default function AddBannedModal({ isOpen, onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setName('')
      setStudentId('')
      setReason('')
      setError('')
      setSaving(false)
    }
  }, [isOpen])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() && !studentId.trim()) {
      setError('Enter a name or a student ID.')
      return
    }
    setSaving(true)
    try {
      await onSubmit({
        name: name.trim(),
        studentId: studentId.trim(),
        reason: reason.trim(),
      })
      onClose()
    } catch (err) {
      console.error('[AddBannedModal] failed:', err)
      setError('Could not add. Please try again.')
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ban Student"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleSubmit} loading={saving}>
            Add to banned list
          </Button>
        </>
      }
    >
      <form className={modalStyles.form} onSubmit={handleSubmit}>
        <label className={modalStyles.field}>
          <span className={modalStyles.label}>Full Name</span>
          <input
            className={modalStyles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            autoFocus
          />
        </label>
        <label className={modalStyles.field}>
          <span className={modalStyles.label}>Student ID / Email</span>
          <input
            className={modalStyles.input}
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="john.doe@school.ca"
          />
        </label>
        <label className={modalStyles.field}>
          <span className={modalStyles.label}>Reason (optional)</span>
          <input
            className={modalStyles.input}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Conduct violation"
          />
        </label>
        {error && <p className={modalStyles.formError}>{error}</p>}
      </form>
    </Modal>
  )
}
