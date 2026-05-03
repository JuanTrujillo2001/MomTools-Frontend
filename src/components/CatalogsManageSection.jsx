import { useEffect, useRef, useState } from 'react'
import InfiniteScroll from 'react-infinite-scroll-component'
import ActionButton from './ActionButton'

export default function CatalogsManageSection({
  catalogs,
  suppliers,
  loading,
  hasMore,
  totalCount,
  onLoadMore,
  onBulkAddCatalogsClick,
  supplierIdFilter,
  setSupplierIdFilter,
  fileQuery,
  setFileQuery,
  onConfigureCatalog,
  onEditSupplier,
  onDownloadExcel,
  onDownloadPdf,
  onDeleteCatalog,
}) {
  const [openDownloadMenuId, setOpenDownloadMenuId] = useState(null)
  const menuRootRef = useRef(null)

  useEffect(() => {
    function onDocMouseDown(e) {
      if (!openDownloadMenuId) return
      const root = menuRootRef.current
      if (!root) return
      if (!root.contains(e.target)) {
        setOpenDownloadMenuId(null)
      }
    }

    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [openDownloadMenuId])

  return (
    <div style={{ display: 'grid', gap: 18 }}>

      <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
        <div style={{ margin: '0 0 12px', display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <h2 style={{fontSize: 18 }}>Lista de catálogos {totalCount > 0 ? `(${catalogs.length} de ${totalCount})` : ''}</h2>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              disabled={loading}
              value={supplierIdFilter}
              onChange={(e) => setSupplierIdFilter?.(e.target.value)}
              style={{
                height: 34,
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                padding: '0 10px',
                minWidth: 190,
              }}
            >
              <option value="">Todos los proveedores</option>
              {(suppliers || []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <input
              disabled={loading}
              value={fileQuery}
              onChange={(e) => setFileQuery?.(e.target.value)}
              placeholder="Buscar por nombre de archivo..."
              style={{
                height: 34,
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                padding: '0 12px',
                minWidth: 260,
              }}
            />
            <ActionButton disabled={loading} onClick={onBulkAddCatalogsClick}>
              + Agregar masivo
            </ActionButton>
          </div>
        </div>
        {catalogs.length === 0 ? (
          <p>No hay catálogos todavía.</p>
        ) : (
          <InfiniteScroll
            dataLength={catalogs.length}
            next={onLoadMore}
            hasMore={hasMore}
            loader={<p style={{ textAlign: 'center', padding: '16px 0', color: 'var(--muted-2)' }}>Cargando más catálogos...</p>}
            endMessage={<p style={{ textAlign: 'center', padding: '16px 0', color: 'var(--muted-2)' }}>No hay más catálogos</p>}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Proveedor</th>
                  <th style={{ textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Formato</th>
                  <th style={{ textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Archivo</th>
                  <th style={{ textAlign: 'right', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {catalogs.map((c) => (
                  <tr key={c.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 0' }}>{c.supplier?.name || 'Sin proveedor'}</td>
                    <td style={{ padding: '12px 0' }}>{String(c.file_name || '').includes('.') ? String(c.file_name).split('.').pop().toUpperCase() : ''}</td>
                    <td style={{ padding: '12px 0' }}>{c.file_name || (c.file_attached ? 'Sí' : 'No')}</td>
                    <td style={{ padding: '12px 0', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <div
                          style={{ position: 'relative' }}
                          ref={String(openDownloadMenuId) === String(c.id) ? menuRootRef : null}
                        >
                          <ActionButton
                            disabled={loading}
                            onClick={() => setOpenDownloadMenuId((prev) => (String(prev) === String(c.id) ? null : String(c.id)))}
                          >
                            Descargar
                          </ActionButton>
                          {String(openDownloadMenuId) === String(c.id) ? (
                            <div
                              style={{
                                position: 'absolute',
                                right: 0,
                                top: 'calc(100% + 6px)',
                                background: 'var(--surface)',
                                border: '1px solid var(--border)',
                                borderRadius: 10,
                                padding: 6,
                                minWidth: 170,
                                zIndex: 20,
                              }}
                            >
                              <button
                                type="button"
                                disabled={loading}
                                onClick={() => {
                                  setOpenDownloadMenuId(null)
                                  onDownloadExcel?.(c)
                                }}
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  padding: '10px 10px',
                                  borderRadius: 8,
                                  border: 0,
                                  background: 'transparent',
                                  color: 'var(--text)',
                                  cursor: 'pointer',
                                }}
                              >
                                Excel
                              </button>

                              {String(c.file_name || '').toLowerCase().endsWith('.pdf') ? (
                                <button
                                  type="button"
                                  disabled={loading}
                                  onClick={() => {
                                    setOpenDownloadMenuId(null)
                                    onDownloadPdf?.(c)
                                  }}
                                  style={{
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '10px 10px',
                                    borderRadius: 8,
                                    border: 0,
                                    background: 'transparent',
                                    color: 'var(--text)',
                                    cursor: 'pointer',
                                  }}
                                >
                                  PDF
                                </button>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                        <ActionButton disabled={loading} onClick={() => onEditSupplier(c)}>
                          Editar proveedor
                        </ActionButton>
                        <ActionButton disabled={loading} onClick={() => onConfigureCatalog(c.id)}>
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
          </InfiniteScroll>
        )}
      </section>
    </div>
  )
}
