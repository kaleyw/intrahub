/**
 * Minimal inline spinner. `size` in px, `color` any CSS color.
 * Uses the shared `spin` keyframes defined in global.css.
 */
export default function Spinner({ size = 16, color = 'currentColor' }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        border: `2px solid ${color}`,
        borderTopColor: 'transparent',
        borderRadius: '50%',
        animation: 'spin 0.6s linear infinite',
        flexShrink: 0,
      }}
    />
  )
}
