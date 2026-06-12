import Modal from '../common/Modal'
import Button from '../common/Button'
import { exportEventCSV } from '../../services/csvExport'

/**
 * Per-event CSV export. Downloads one row per student (signups + walk-ins)
 * with attendance status, partner, and song suggestion.
 */
export default function ExportModal({ isOpen, onClose, event, roster, attendance }) {
  function handleDownload() {
    exportEventCSV(event, roster, attendance)
    onClose()
  }

  const count = roster?.length || 0

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Export attendance"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleDownload} disabled={count === 0}>
            Download CSV
          </Button>
        </>
      }
    >
      <p style={{ marginBottom: 'var(--space-3)' }}>
        Download a CSV for <strong>{event?.name}</strong> with {count} student
        {count === 1 ? '' : 's'}. Columns:
      </p>
      <ul
        style={{
          listStyle: 'disc',
          paddingLeft: 'var(--space-6)',
          color: 'var(--color-text-secondary)',
          fontSize: 'var(--text-sm)',
          lineHeight: 1.8,
        }}
      >
        <li>Name, Email, Registered</li>
        <li>Attendance Status (Present / Absent / Pending)</li>
      </ul>
    </Modal>
  )
}
