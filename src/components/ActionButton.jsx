export default function ActionButton({ children, variant = 'neutral', ...props }) {
  const stylesByVariant = {
    neutral: { background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' },
    primary: { background: 'var(--primary)', border: '1px solid var(--primary)', color: 'var(--primary-contrast)' },
    danger: { background: 'var(--danger-soft)', border: '1px solid var(--danger)', color: 'var(--danger)' },
  }

  return (
    <button
      type={props.type || 'button'}
      {...props}
      style={{
        minWidth: 78,
        height: 32,
        padding: '0 10px',
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 700,
        ...stylesByVariant[variant],
        ...(props.style || {}),
      }}
    >
      {children}
    </button>
  )
}
