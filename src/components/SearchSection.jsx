import ActionButton from './ActionButton'
import { LabeledInput, LabeledSelect } from './FormFields'

export default function SearchSection({
  searchBy,
  setSearchBy,
  searchMode,
  setSearchMode,
  searchQuery,
  setSearchQuery,
  loading,
  exporting,
  onSearch,
  onExport,
  searchResults,
  selectedResultIds,
  setSelectedResultIds,
  onAddSelectedToCart,
}) {
  const allSelected =
    Array.isArray(searchResults) &&
    searchResults.length > 0 &&
    Array.isArray(selectedResultIds) &&
    searchResults.every((r) => selectedResultIds.includes(String(r.catalog_item_id)))

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
        <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Filtro de búsqueda</h2>
        <form onSubmit={onSearch}>
          <div
            style={{
              display: 'grid',
              gap: 10,
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              alignItems: 'end',
            }}
          >
            <LabeledSelect value={searchBy} onChange={(e) => setSearchBy(e.target.value)} label="Buscar por">
              <option value="code">Código</option>
              <option value="description">Descripción</option>
            </LabeledSelect>

            <LabeledSelect value={searchMode} onChange={(e) => setSearchMode(e.target.value)} label="Modo">
              <option value="exact">Exacta</option>
              <option value="contains">Contiene</option>
            </LabeledSelect>

            <LabeledInput
              label={searchBy === 'code' ? 'Código' : 'Descripción'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchBy === 'code' ? 'Ej: ABC123' : 'Ej: tornillo, cruceta, ...'}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
            <ActionButton type="submit" variant="primary" disabled={loading || exporting || !searchQuery.trim()} style={{ minWidth: 140 }}>
              {loading ? 'Buscando...' : 'Buscar'}
            </ActionButton>
            <ActionButton
              type="button"
              disabled={loading || exporting || !searchQuery.trim()}
              style={{ minWidth: 140 }}
              onClick={onExport}
            >
              {exporting ? 'Exportando...' : 'Exportar Excel'}
            </ActionButton>
            <ActionButton
              type="button"
              variant="primary"
              disabled={loading || exporting || !Array.isArray(selectedResultIds) || selectedResultIds.length === 0}
              style={{ minWidth: 200 }}
              onClick={onAddSelectedToCart}
            >
              Agregar a lista de compras
            </ActionButton>
          </div>
        </form>
      </section>

      <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
        <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Resultados</h2>

        {searchResults.length === 0 ? (
          <p>Sin resultados.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th style={{ width: 42, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedResultIds(searchResults.map((r) => String(r.catalog_item_id)))
                        } else {
                          setSelectedResultIds([])
                        }
                      }}
                    />
                  </th>
                  <th style={{ width: 120, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Código</th>
                  <th style={{ width: 480, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Descripción</th>
                  <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Precio</th>
                  <th style={{ width: 160, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Marca</th>
                  <th style={{ width: 220, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Catálogo</th>
                  <th style={{ width: 120, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Hoja/Fila</th>
                </tr>
              </thead>
              <tbody>
                {searchResults.map((r, idx) => (
                  <tr
                    key={`${r.catalog_id || 'c'}-${r.sheet_config_id || 'sc'}-${r.row_number || 'r'}-${idx}`}
                    style={{ borderTop: '1px solid var(--border)' }}
                  >
                    <td style={{ padding: '12px 0' }}>
                      <input
                        type="checkbox"
                        checked={Array.isArray(selectedResultIds) && selectedResultIds.includes(String(r.catalog_item_id))}
                        onChange={(e) => {
                          const id = String(r.catalog_item_id)
                          if (e.target.checked) {
                            setSelectedResultIds((prev) => (Array.isArray(prev) ? Array.from(new Set([...prev, id])) : [id]))
                          } else {
                            setSelectedResultIds((prev) => (Array.isArray(prev) ? prev.filter((x) => x !== id) : []))
                          }
                        }}
                      />
                    </td>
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
                      {r.brand || ''}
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
  )
}
