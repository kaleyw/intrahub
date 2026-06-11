import { useParams } from 'react-router-dom'
import TopBar from '../components/layout/TopBar'

export default function StudentProfile() {
  const { studentKey } = useParams()
  return (
    <>
      <TopBar title="Student Profile" subtitle={studentKey} />
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Student profile coming in Phase 5.
      </div>
    </>
  )
}
