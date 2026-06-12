import { useState } from 'react'
import TopBar from '../components/layout/TopBar'
import TabBar from '../components/common/TabBar'
import IntegrationsTab from '../components/settings/IntegrationsTab'
import BannedStudentsTab from '../components/settings/BannedStudentsTab'

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'integrations', label: 'Integrations' },
  { key: 'banned', label: 'Banned Students' },
  { key: 'danger', label: 'Danger Zone' },
]

function Placeholder({ children }) {
  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-8)',
        color: 'var(--color-text-secondary)',
      }}
    >
      {children}
    </div>
  )
}

export default function Settings() {
  const [tab, setTab] = useState('integrations')

  return (
    <>
      <TopBar title="Settings" />
      <TabBar tabs={TABS} value={tab} onChange={setTab} />

      {tab === 'general' && (
        <Placeholder>General settings coming in a later phase.</Placeholder>
      )}
      {tab === 'integrations' && <IntegrationsTab />}
      {tab === 'banned' && <BannedStudentsTab />}
      {tab === 'danger' && (
        <Placeholder>Year Reset arrives in Phase 8.</Placeholder>
      )}
    </>
  )
}
