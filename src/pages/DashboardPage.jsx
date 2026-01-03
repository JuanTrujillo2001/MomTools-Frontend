import ToolCard from '../components/ToolCard'

export default function DashboardPage({ currentUser, loadingUser, error, onLogout, onNavigate }) {
  return (
    <div style={{ maxWidth: 1200, margin: '28px auto', padding: '0 16px', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>MomTools Hub</h1>
          <div style={{ fontSize: 13, color: '#475569', marginTop: 6 }}>Selecciona una herramienta</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button type="button" onClick={onLogout} style={{ padding: '8px 10px', fontSize: 12 }}>
            Cerrar sesión
          </button>
        </div>
      </div>

      {loadingUser ? <p style={{ marginTop: 12 }}>Cargando usuario...</p> : null}

      {currentUser ? (
        <div style={{ marginTop: 12, fontSize: 12, color: '#334155' }}>Sesión: {currentUser.email}</div>
      ) : null}

      {error ? <p style={{ color: 'crimson', marginTop: 12 }}>{error}</p> : null}

      <div
        style={{
          display: 'grid',
          gap: 14,
          marginTop: 18,
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        }}
      >
        <ToolCard
          title="Catálogos"
          description="Gestiona catálogos Excel, configura columnas y busca códigos en todos tus catálogos."
          onClick={() => onNavigate('catalogs')}
        />
      </div>
    </div>
  )
}
