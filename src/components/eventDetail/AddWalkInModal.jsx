import { useEffect, useState } from 'react'
import Modal from '../common/Modal'
import Button from '../common/Button'
import modalStyles from '../events/NewEventModal.module.css'

/**
 * Adds a walk-in student to an event's attendance (someone who showed up
 * without signing up). Name is required; Student ID / email is optional.
 */
export default function AddWalkInModal({ isOpen, onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setName('')
      setStudentId('')
      setError('')
      setSaving(false)
    }
  }, [isOpen])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Enter the student’s name.')
      return
    }
    setSaving(true)
    try {
      await onSubmit(name.trim(), studentId.trim())
      onClose()
    } catch (err) {
      console.error('[AddWalkInModal] failed:', err)
      setError('Could not add the student. Please try again.')
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Walk-in Student"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={saving}>
            Add & mark present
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
            placeholder="Jane Smith"
            autoFocus
          />
        </label>
        <label className={modalStyles.field}>
          <span className={modalStyles.label}>Student ID / Email (optional)</span>
          <input
            className={modalStyles.input}
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="jane.smith@school.ca"
          />
        </label>
        {error && <p className={modalStyles.formError}>{error}</p>}
      </form>
    </Modal>
  )
}
