import TopBar from '../components/layout/TopBar'

export default function Dashboard() {
  return (
    <>
      <TopBar title="Events" />
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Event dashboard coming in Phase 2.
      </div>
    </>
  )
}
