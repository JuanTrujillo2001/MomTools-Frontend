export default function Modal({ title, open, onClose, children, width = '80vw', maxWidth = '80vw', height = '80vh', maxHeight = '80vh' }) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 50,
      }}
    >
      <div
        style={{
          width,
          maxWidth,
          background: 'var(--surface)',
          borderRadius: 14,
          border: '1px solid var(--border)',
          padding: 22,
          height,
          maxHeight,
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: 16, fontWeight: 800 }}>{title}</div>
          <button type="button" onClick={onClose} style={{ padding: '8px 10px', fontSize: 12 }}>
            Cerrar
          </button>
        </div>
        <div style={{ marginTop: 16 }}>{children}</div>
      </div>
    </div>
  )
}
