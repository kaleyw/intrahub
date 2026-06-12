import { useState } from 'react'
import TopBar from '../components/layout/TopBar'
import TabBar from '../components/common/TabBar'
import GeneralTab from '../components/settings/GeneralTab'
import IntegrationsTab from '../components/settings/IntegrationsTab'
import BannedStudentsTab from '../components/settings/BannedStudentsTab'
import DangerZoneTab from '../components/settings/DangerZoneTab'

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'integrations', label: 'Integrations' },
  { key: 'banned', label: 'Banned Students' },
  { key: 'danger', label: 'Danger Zone' },
]

export default function Settings() {
  const [tab, setTab] = useState('integrations')

  return (
    <>
      <TopBar title="Settings" />
      <TabBar tabs={TABS} value={tab} onChange={setTab} />

      {tab === 'general' && <GeneralTab />}
      {tab === 'integrations' && <IntegrationsTab />}
      {tab === 'banned' && <BannedStudentsTab />}
      {tab === 'danger' && <DangerZoneTab />}
    </>
  )
}
