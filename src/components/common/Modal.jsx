import { useEffect } from 'react'
import styles from './Modal.module.css'

/**
 * Centered modal with dark backdrop. Closes on backdrop click and Escape.
 * `danger` adds a red accent header bar (used by the Year Reset modal).
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  danger = false,
  children,
  footer,
}) {
  useEffect(() => {
    if (!isOpen) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className={styles.backdrop} onMouseDown={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {danger && <div className={styles.dangerBar} />}
        {title && <h2 className={styles.title}>{title}</h2>}
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  )
}
