export default function ActionButton({ children, variant = 'neutral', ...props }) {
  const stylesByVariant = {
    neutral: { background: '#fff', border: '1px solid #cbd5e1', color: '#0f172a' },
    primary: { background: '#0f172a', border: '1px solid #0f172a', color: '#fff' },
    danger: { background: '#fee2e2', border: '1px solid #fecaca', color: '#991b1b' },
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
