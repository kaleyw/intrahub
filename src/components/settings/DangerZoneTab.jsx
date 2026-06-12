import { useState } from 'react'
import Button from '../common/Button'
import YearResetModal from './YearResetModal'
import styles from './SettingsPanels.module.css'

/** Danger Zone: the Year Reset action, fenced in a red-bordered section. */
export default function DangerZoneTab() {
  const [resetOpen, setResetOpen] = useState(false)

  return (
    <div className={`${styles.panel} ${styles.dangerPanel}`}>
      <section className={styles.section}>
        <h3 className={styles.heading}>Reset Year</h3>
        <p className={styles.desc}>
          Permanently deletes all events and attendance records to start a fresh
          year. Keeps your API key and connection settings. Your Google Sheets
          are never touched. This cannot be undone.
        </p>
        <Button variant="danger" onClick={() => setResetOpen(true)}>
          Reset Year
        </Button>
      </section>

      <YearResetModal isOpen={resetOpen} onClose={() => setResetOpen(false)} />
    </div>
  )
}
