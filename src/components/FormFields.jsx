export function LabeledInput({ label, ...inputProps }) {
  return (
    <label style={{ display: 'block' }}>
      {label}
      <input
        {...inputProps}
        style={{
          width: '100%',
          padding: 10,
          marginTop: 6,
          borderRadius: 10,
          border: '1px solid var(--border)',
          boxSizing: 'border-box',
          ...(inputProps.style || {}),
        }}
      />
    </label>
  )
}

export function LabeledSelect({ label, children, ...selectProps }) {
  return (
    <label style={{ display: 'block' }}>
      {label}
      <select
        {...selectProps}
        style={{
          width: '100%',
          padding: 10,
          marginTop: 6,
          borderRadius: 10,
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          color: 'var(--text)',
          boxSizing: 'border-box',
          ...(selectProps.style || {}),
        }}
      >
        {children}
      </select>
    </label>
  )
}
