import styles from './Button.module.css'
import Spinner from './Spinner'

/**
 * Button with design-system variants.
 * variant: 'primary' | 'secondary' | 'danger' | 'ghost'
 * When `loading`, the button is disabled and shows an inline spinner.
 */
export default function Button({
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const isDisabled = disabled || loading
  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...rest}
    >
      {loading && <Spinner size={14} />}
      {children}
    </button>
  )
}
