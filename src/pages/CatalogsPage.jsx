import { useEffect, useMemo, useRef, useState } from 'react'
import {
  createCatalog,
  createSheetConfig,
  deleteCatalog,
  deleteSheetConfig,
  exportSearchToExcel,
  listCatalogs,
  listCatalogTypes,
  listSheetConfigs,
  searchCode,
  updateSheetConfig,
} from '../api/catalogs'
import ActionButton from '../components/ActionButton'
import AddCatalogModal from '../components/AddCatalogModal'
import CatalogConfigModal from '../components/CatalogConfigModal'

export default function CatalogsPage({ currentUser, loadingUser, error, onLogout, onBack }) {
  const [catalogTypes, setCatalogTypes] = useState([])
  const [catalogs, setCatalogs] = useState([])
  const [selectedCatalogId, setSelectedCatalogId] = useState('')
  const [sheetConfigs, setSheetConfigs] = useState([])

  const selectedCatalog = useMemo(
    () => catalogs.find((c) => String(c.id) === String(selectedCatalogId)) || null,
    [catalogs, selectedCatalogId]
  )

  const [newCatalogName, setNewCatalogName] = useState('')
  const [newCatalogTypeId, setNewCatalogTypeId] = useState('')
  const [newCatalogFile, setNewCatalogFile] = useState(null)

  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false)
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false)

  const [sheetName, setSheetName] = useState('')
  const [codeColumns, setCodeColumns] = useState('A')
  const [descriptionColumns, setDescriptionColumns] = useState('')
  const [priceColumns, setPriceColumns] = useState('')

  const [showAddConfigForm, setShowAddConfigForm] = useState(false)
  const [editingSheetConfigIds, setEditingSheetConfigIds] = useState({})
  const sheetConfigInputRefs = useRef({})

  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  // Tab state: 'manage' or 'search'
  const [activeTab, setActiveTab] = useState('manage')

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMode, setSearchMode] = useState('exact')
  const [searchBy, setSearchBy] = useState('code')
  const [searchResults, setSearchResults] = useState([])
  const [exporting, setExporting] = useState(false)

  const mergedError = localError || error

  useEffect(() => {
    Promise.all([listCatalogTypes(), listCatalogs()])
      .then(([types, catalogsList]) => {
        setCatalogTypes(types)
        setCatalogs(catalogsList)
        if (!selectedCatalogId && catalogsList.length > 0) {
          setSelectedCatalogId(String(catalogsList[0].id))
        }
      })
      .catch((e) => setLocalError(e.message))
  }, [])

  useEffect(() => {
    if (!selectedCatalogId) {
      setSheetConfigs([])
      return
    }

    listSheetConfigs(selectedCatalogId)
      .then((configs) => setSheetConfigs(configs))
      .catch((e) => setLocalError(e.message))
  }, [selectedCatalogId])

  async function refreshCatalogs() {
    const catalogsList = await listCatalogs()
    setCatalogs(catalogsList)
    if (selectedCatalogId) return
    if (catalogsList.length > 0) setSelectedCatalogId(String(catalogsList[0].id))
  }

  async function onCreateCatalog(e) {
    e.preventDefault()
    setLocalError('')
    setLoading(true)

    try {
      if (!newCatalogName.trim()) throw new Error('Catalog name is required')
      if (!newCatalogTypeId) throw new Error('Catalog type is required')
      if (!newCatalogFile) throw new Error('File is required')

      const created = await createCatalog({
        name: newCatalogName.trim(),
        catalogTypeId: newCatalogTypeId,
        file: newCatalogFile,
      })

      await refreshCatalogs()
      setSelectedCatalogId(String(created.id))
      setNewCatalogName('')
      setNewCatalogTypeId('')
      setNewCatalogFile(null)
      setIsCatalogModalOpen(false)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onDeleteCatalog(catalog) {
    const ok = window.confirm(`¿Eliminar el catálogo "${catalog.name}"?`) 
    if (!ok) return

    setLocalError('')
    setLoading(true)

    try {
      await deleteCatalog(catalog.id)
      await refreshCatalogs()

      if (String(selectedCatalogId) === String(catalog.id)) {
        const next = catalogs.filter((c) => String(c.id) !== String(catalog.id))
        setSelectedCatalogId(next.length > 0 ? String(next[0].id) : '')
      }
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function openConfigModal(catalogId) {
    setSelectedCatalogId(String(catalogId))
    setIsConfigModalOpen(true)
  }

  function startEditSheetConfig(sc) {
    setEditingSheetConfigIds((prev) => ({ ...prev, [sc.id]: true }))
  }

  function cancelEditSheetConfig(sheetConfigId) {
    setEditingSheetConfigIds((prev) => ({ ...prev, [sheetConfigId]: false }))
  }

  function getSheetConfigRefs(sheetConfigId) {
    if (!sheetConfigInputRefs.current[sheetConfigId]) {
      sheetConfigInputRefs.current[sheetConfigId] = {}
    }
    return sheetConfigInputRefs.current[sheetConfigId]
  }

  function parseColumns(value) {
    return value
      .split(',')
      .map((v) => v.trim().toUpperCase())
      .filter(Boolean)
  }

  async function onCreateSheetConfig(e) {
    e.preventDefault()
    setLocalError('')
    setLoading(true)

    try {
      if (!selectedCatalogId) throw new Error('Select a catalog first')

      const payload = {
        sheet_name: sheetName.trim(),
        code_columns: parseColumns(codeColumns),
        description_columns: parseColumns(descriptionColumns),
        price_columns: parseColumns(priceColumns),
      }

      await createSheetConfig(selectedCatalogId, payload)
      const configs = await listSheetConfigs(selectedCatalogId)
      setSheetConfigs(configs)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onUpdateSheetConfig(sc) {
    setLocalError('')
    setLoading(true)

    try {
      await updateSheetConfig(selectedCatalogId, sc.id, {
        sheet_name: sc.sheet_name,
        code_columns: sc.code_columns,
        description_columns: sc.description_columns,
        price_columns: sc.price_columns,
      })
      const configs = await listSheetConfigs(selectedCatalogId)
      setSheetConfigs(configs)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onDeleteSheetConfig(sc) {
    setLocalError('')
    setLoading(true)
    try {
      if (!selectedCatalogId) throw new Error('Select a catalog first')
      await deleteSheetConfig(selectedCatalogId, sc.id)
      cancelEditSheetConfig(sc.id)
      const configs = await listSheetConfigs(selectedCatalogId)
      setSheetConfigs(configs)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onSearch(e) {
    e.preventDefault()
    setLocalError('')
    setLoading(true)
    try {
      const payload = await searchCode({ q: searchQuery, mode: searchMode, searchBy, limit: 200 })
      setSearchResults(payload.results || [])
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onExport() {
    setExporting(true)
    setLocalError('')
    try {
      await exportSearchToExcel({ q: searchQuery, mode: searchMode, searchBy, limit: 1000 })
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div style={{ maxWidth: 1400, margin: '28px auto', padding: '0 16px', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>Catálogos</h1>
          <div style={{ fontSize: 13, color: '#475569', marginTop: 6 }}>Sube archivos y configura cómo se leen.</div>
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

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginTop: 18, borderBottom: '2px solid #e2e8f0' }}>
        <button
          type="button"
          onClick={() => setActiveTab('manage')}
          style={{
            padding: '12px 24px',
            fontSize: 14,
            fontWeight: activeTab === 'manage' ? 600 : 400,
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'manage' ? '2px solid #3b82f6' : '2px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer',
            color: activeTab === 'manage' ? '#3b82f6' : '#64748b',
          }}
        >
          Gestión de Catálogos
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('search')}
          style={{
            padding: '12px 24px',
            fontSize: 14,
            fontWeight: activeTab === 'search' ? 600 : 400,
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'search' ? '2px solid #3b82f6' : '2px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer',
            color: activeTab === 'search' ? '#3b82f6' : '#64748b',
          }}
        >
          Búsqueda de Códigos
        </button>
      </div>

      <div style={{ display: 'grid', gap: 18, marginTop: 18 }}>
        {/* Tab: Gestión de Catálogos */}
        {activeTab === 'manage' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Administración</h2>
              <ActionButton variant="primary" disabled={loading} onClick={() => setIsCatalogModalOpen(true)}>
                + Agregar catálogo
              </ActionButton>
            </div>

            <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Lista de catálogos</h3>
              {catalogs.length === 0 ? (
                <p>No hay catálogos todavía.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Nombre</th>
                      <th style={{ textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Tipo</th>
                      <th style={{ textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Archivo</th>
                      <th style={{ textAlign: 'right', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catalogs.map((c) => (
                      <tr key={c.id} style={{ borderTop: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 0' }}>{c.name}</td>
                        <td style={{ padding: '12px 0' }}>{c.catalog_type?.name}</td>
                        <td style={{ padding: '12px 0' }}>{c.file_name || (c.file_attached ? 'Sí' : 'No')}</td>
                        <td style={{ padding: '12px 0', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <ActionButton
                              disabled={loading}
                              onClick={() => {
                                setShowAddConfigForm(false)
                                openConfigModal(c.id)
                              }}
                            >
                              Configurar
                            </ActionButton>
                            <ActionButton variant="danger" disabled={loading} onClick={() => onDeleteCatalog(c)}>
                              Eliminar
                            </ActionButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </>
        )}

        {/* Tab: Búsqueda de Códigos */}
        {activeTab === 'search' && (
          <>
            <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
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
                  <label>
                    Buscar por
                    <select
                      value={searchBy}
                      onChange={(e) => setSearchBy(e.target.value)}
                      style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    >
                      <option value="code">Código</option>
                      <option value="description">Descripción</option>
                    </select>
                  </label>

                  <label>
                    Modo
                    <select
                      value={searchMode}
                      onChange={(e) => setSearchMode(e.target.value)}
                      style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    >
                      <option value="exact">Exacta</option>
                      <option value="contains">Contiene</option>
                    </select>
                  </label>

                  <label>
                    {searchBy === 'code' ? 'Código' : 'Descripción'}
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={searchBy === 'code' ? 'Ej: ABC123' : 'Ej: tornillo, cruceta, ...'}
                      style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    />
                  </label>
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
                        <th style={{ width: 120, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Código</th>
                        <th style={{ width: 480, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Descripción</th>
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
          </>
        )}

        <AddCatalogModal
          open={isCatalogModalOpen}
          onClose={() => setIsCatalogModalOpen(false)}
          loading={loading}
          catalogTypes={catalogTypes}
          newCatalogName={newCatalogName}
          setNewCatalogName={setNewCatalogName}
          newCatalogTypeId={newCatalogTypeId}
          setNewCatalogTypeId={setNewCatalogTypeId}
          setNewCatalogFile={setNewCatalogFile}
          onSubmit={onCreateCatalog}
        />

        <CatalogConfigModal
          open={isConfigModalOpen}
          onClose={() => setIsConfigModalOpen(false)}
          loading={loading}
          catalogs={catalogs}
          selectedCatalogId={selectedCatalogId}
          setSelectedCatalogId={setSelectedCatalogId}
          selectedCatalog={selectedCatalog}
          showAddConfigForm={showAddConfigForm}
          setShowAddConfigForm={setShowAddConfigForm}
          sheetName={sheetName}
          setSheetName={setSheetName}
          codeColumns={codeColumns}
          setCodeColumns={setCodeColumns}
          descriptionColumns={descriptionColumns}
          setDescriptionColumns={setDescriptionColumns}
          priceColumns={priceColumns}
          setPriceColumns={setPriceColumns}
          onCreateSheetConfig={onCreateSheetConfig}
          sheetConfigs={sheetConfigs}
          editingSheetConfigIds={editingSheetConfigIds}
          getSheetConfigRefs={getSheetConfigRefs}
          startEditSheetConfig={startEditSheetConfig}
          cancelEditSheetConfig={cancelEditSheetConfig}
          onUpdateSheetConfig={onUpdateSheetConfig}
          onDeleteSheetConfig={onDeleteSheetConfig}
          parseColumns={parseColumns}
        />
      </div>
    </div>
  )
}
