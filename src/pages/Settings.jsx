import TopBar from '../components/layout/TopBar'

export default function Settings() {
  return (
    <>
      <TopBar title="Settings" />
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Settings (General / Integrations / Banned Students / Danger Zone)
        coming in Phases 3, 6, and 8.
      </div>
    </>
  )
}
