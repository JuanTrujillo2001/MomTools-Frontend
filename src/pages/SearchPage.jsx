import { useState } from 'react'
import { searchCode, exportSearchToExcel } from '../api/catalogs'
import ActionButton from '../components/ActionButton'

export default function SearchPage({ currentUser, loadingUser, error, onLogout, onBack }) {
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMode, setSearchMode] = useState('exact')
  const [searchResults, setSearchResults] = useState([])
  const [exporting, setExporting] = useState(false)

  const mergedError = localError || error

  async function onSearch(e) {
    e.preventDefault()
    setLocalError('')
    setLoading(true)
    try {
      const payload = await searchCode({ q: searchQuery, mode: searchMode, limit: 200 })
      setSearchResults(payload.results || [])
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 1200, margin: '28px auto', padding: '0 16px', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>Búsqueda de código</h1>
          <div style={{ fontSize: 13, color: '#475569', marginTop: 6 }}>Busca en los catálogos cargados.</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <ActionButton disabled={loading} onClick={onBack}>
            Volver
          </ActionButton>
          <ActionButton disabled={loading} onClick={onLogout}>
            Cerrar sesión
          </ActionButton>
        </div>
      </div>

      {loadingUser ? <p>Cargando usuario...</p> : null}

      {currentUser ? (
        <div style={{ marginTop: 12, fontSize: 12, color: '#334155' }}>
          Sesión: {currentUser.email}
        </div>
      ) : null}

      {mergedError ? <p style={{ color: 'crimson', marginTop: 12 }}>{mergedError}</p> : null}

      <div style={{ display: 'grid', gap: 18, marginTop: 18 }}>
        <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Filtro</h2>
          <form onSubmit={onSearch}>
            <div
              style={{
                display: 'grid',
                gap: 10,
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                alignItems: 'end',
              }}
            >
              <label>
                Modo
                <select
                  value={searchMode}
                  onChange={(e) => setSearchMode(e.target.value)}
                  style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1' }}
                >
                  <option value="exact">Exacta</option>
                  <option value="contains">Contiene</option>
                </select>
              </label>

              <label>
                Código
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ej: ABC123"
                  style={{ width: '100%', padding: 10, marginTop: 6 }}
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <ActionButton type="submit" variant="primary" disabled={loading || exporting || !searchQuery.trim()} style={{ minWidth: 140 }}>
                  {loading ? 'Buscando...' : 'Buscar'}
                </ActionButton>
                <ActionButton
                  type="button"
                  disabled={loading || exporting || !searchQuery.trim()}
                  style={{ minWidth: 140 }}
                  onClick={async () => {
                    setExporting(true)
                    setLocalError('')
                    try {
                      await exportSearchToExcel({ q: searchQuery, mode: searchMode, limit: 1000 })
                    } catch (err) {
                      setLocalError(err.message)
                    } finally {
                      setExporting(false)
                    }
                  }}
                >
                  {exporting ? 'Exportando...' : 'Exportar Excel'}
                </ActionButton>
              </div>
            </div>
          </form>
        </section>

        <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Resultados</h2>

          {searchResults.length === 0 ? (
            <p>Sin resultados.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <thead>
                  <tr>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Código</th>
                    <th style={{ width: 360, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Descripción</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Precio</th>
                    <th style={{ width: 220, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Catálogo</th>
                    <th style={{ width: 120, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Hoja/Fila</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((r, idx) => (
                    <tr
                      key={`${r.catalog_id || 'c'}-${r.sheet_config_id || 'sc'}-${r.row_number || 'r'}-${idx}`}
                      style={{ borderTop: '1px solid #e2e8f0' }}
                    >
                      <td style={{ padding: '12px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.code}
                      </td>
                      <td style={{ padding: '12px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {Array.isArray(r.descriptions) ? r.descriptions.join(' | ') : ''}
                      </td>
                      <td style={{ padding: '12px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {Array.isArray(r.prices) ? r.prices.join(' | ') : ''}
                      </td>
                      <td style={{ padding: '12px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.catalog_name}
                      </td>
                      <td style={{ padding: '12px 0' }}>
                        {r.sheet_name ? `${r.sheet_name}` : ''}
                        {r.row_number ? ` / ${r.row_number}` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
