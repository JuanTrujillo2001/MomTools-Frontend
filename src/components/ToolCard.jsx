export default function ToolCard({ title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        textAlign: 'left',
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: 18,
        minHeight: 96,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>{title}</div>
      <div style={{ fontSize: 13, fontWeight: 500, color: '#334155', marginTop: 6 }}>{description}</div>
    </button>
  )
}
