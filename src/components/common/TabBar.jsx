import styles from './TabBar.module.css'

/**
 * Horizontal tab switcher.
 * tabs: [{ key, label, count? }]
 * value: active key, onChange: (key) => void
 */
export default function TabBar({ tabs, value, onChange }) {
  return (
    <div className={styles.tabbar} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          role="tab"
          aria-selected={value === tab.key}
          className={`${styles.tab} ${value === tab.key ? styles.active : ''}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
          {typeof tab.count === 'number' && (
            <span className={styles.count}>{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
