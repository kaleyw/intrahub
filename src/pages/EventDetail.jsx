import { useParams } from 'react-router-dom'
import TopBar from '../components/layout/TopBar'

export default function EventDetail() {
  const { id } = useParams()
  return (
    <>
      <TopBar title="Event" subtitle={`Event ID: ${id}`} />
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Event detail (Students / Attendance / Song Suggestions) coming in
        Phases 3-5.
      </div>
    </>
  )
}
