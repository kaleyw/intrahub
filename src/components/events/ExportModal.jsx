import Modal from '../common/Modal'
import Button from '../common/Button'

/**
 * CSV export modal. Shell for Phase 2 — the actual PapaParse generation and
 * column options are implemented in Phase 7 (Reporting & Export).
 */
export default function ExportModal({ isOpen, onClose }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Export"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <p>CSV export will be available in Phase 7.</p>
    </Modal>
  )
}
