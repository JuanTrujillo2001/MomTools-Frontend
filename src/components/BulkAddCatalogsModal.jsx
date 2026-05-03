import { useMemo, useRef, useState, useEffect } from 'react'
import ActionButton from './ActionButton'
import Modal from './Modal'
import { LabeledSelect } from './FormFields'
import { getBulkUploadStatus } from '../api/catalogs'

export default function BulkAddCatalogsModal({ open, onClose, loading, suppliers, onSubmit, onRefreshCatalogs }) {
  const fileInputRef = useRef(null)
  const [rows, setRows] = useState([])
  const [bulkUploadId, setBulkUploadId] = useState(null)
  const [uploadStatus, setUploadStatus] = useState(null)
  const pollingIntervalRef = useRef(null)

  const resultsByIndex = useMemo(() => {
    const map = new Map()
    const list = Array.isArray(uploadStatus?.results) ? uploadStatus.results : []
    list.forEach((r) => {
      if (r && Number.isFinite(Number(r.index))) {
        map.set(Number(r.index), r)
      }
    })
    return map
  }, [uploadStatus?.results])

  const canSubmit = useMemo(() => {
    if (rows.length === 0) return false
    return rows.every((r) => r.file && String(r.supplierId || '').trim() !== '')
  }, [rows])

  function addFiles(files) {
    const list = Array.from(files || [])
    if (list.length === 0) return

    setRows((prev) => {
      const next = [...prev]
      list.forEach((file) => {
        next.push({ id: crypto.randomUUID(), file, supplierId: '' })
      })
      return next
    })
  }

  function reset() {
    setRows([])
    setBulkUploadId(null)
    setUploadStatus(null)
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
  }

  useEffect(() => {
    if (!bulkUploadId) return

    // Stop polling if already completed or failed
    if (uploadStatus?.status === 'completed' || uploadStatus?.status === 'failed') {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
      return
    }

    async function pollStatus() {
      try {
        const status = await getBulkUploadStatus(bulkUploadId)
        setUploadStatus(status)

        if (status.status === 'completed' || status.status === 'failed') {
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current)
            pollingIntervalRef.current = null
          }
          if (status.status === 'completed') {
            onRefreshCatalogs?.()
          }
        }
      } catch (err) {
        console.error('Error polling status:', err)
      }
    }

    pollStatus()
    pollingIntervalRef.current = setInterval(pollStatus, 1500)

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [bulkUploadId, uploadStatus?.status, onRefreshCatalogs])

  return (
    <Modal
      title="Agregar catálogos (masivo)"
      open={open}
      onClose={() => {
        if (!loading) onClose()
      }}
      width="900px"
      maxWidth="95vw"
      height="auto"
      maxHeight="90vh"
    >
      <div style={{ display: 'grid', gap: 12 }}>
        <div
          onDragOver={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
          onDrop={(e) => {
            e.preventDefault()
            e.stopPropagation()
            if (loading) return
            addFiles(e.dataTransfer?.files)
          }}
          style={{
            border: '1px dashed var(--border)',
            borderRadius: 12,
            padding: 14,
            background: 'var(--surface)',
          }}
        >
          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Arrastra archivos aquí</div>
              <div style={{ fontSize: 12, color: 'var(--muted-2)', marginTop: 4 }}>O selecciona varios archivos para cargar.</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={(e) => {
                  if (loading) return
                  addFiles(e.target.files)
                  e.target.value = ''
                }}
                style={{ display: 'none' }}
              />
              <ActionButton disabled={loading} onClick={() => fileInputRef.current?.click()}>
                Seleccionar archivos
              </ActionButton>
              <ActionButton
                disabled={loading || rows.length === 0}
                onClick={() => {
                  reset()
                }}
              >
                Limpiar
              </ActionButton>
            </div>
          </div>
        </div>

        {uploadStatus && (
          <div style={{ padding: 14, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
              {uploadStatus.status === 'completed' && `Carga completada - ${uploadStatus.processed}/${uploadStatus.total}`}
              {uploadStatus.status === 'failed' && `Error en la carga - ${uploadStatus.processed}/${uploadStatus.total}`}
              {uploadStatus.status === 'processing' && `Procesando catálogos... ${uploadStatus.processed}/${uploadStatus.total}`}
              {uploadStatus.status === 'pending' && `Iniciando... ${uploadStatus.processed}/${uploadStatus.total}`}
            </div>
            <div style={{ width: '100%', height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${uploadStatus.progress_percentage || 0}%`,
                  height: '100%',
                  background: uploadStatus.status === 'failed' ? 'var(--danger)' : 'var(--primary)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted-2)', marginTop: 6 }}>
              {uploadStatus.status === 'completed' && 'Completado'}
              {uploadStatus.status === 'failed' && 'Error en el proceso'}
              {uploadStatus.status === 'processing' && `${uploadStatus.progress_percentage.toFixed(1)}%`}
            </div>
            {uploadStatus.status === 'completed' && uploadStatus.results && (
              <div style={{ marginTop: 10, fontSize: 12 }}>
                <div style={{ color: 'var(--success)' }}>
                  ✓ Exitosos: {uploadStatus.results.filter(r => r.success).length}
                </div>
                {uploadStatus.results.filter(r => !r.success).length > 0 && (
                  <div style={{ color: 'var(--danger)', marginTop: 4 }}>
                    ✗ Fallidos: {uploadStatus.results.filter(r => !r.success).length}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {rows.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--muted-2)' }}>No has agregado archivos todavía.</div>
        ) : (
          <div style={{ overflow: 'auto', border: '1px solid var(--border)', borderRadius: 12 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
              <thead>
                <tr style={{ background: 'var(--surface)' }}>
                  <th style={{ textAlign: 'left', fontSize: 12, padding: 10, color: 'var(--muted-2)' }}>Estado</th>
                  <th style={{ textAlign: 'left', fontSize: 12, padding: 10, color: 'var(--muted-2)' }}>Archivo</th>
                  <th style={{ textAlign: 'left', fontSize: 12, padding: 10, color: 'var(--muted-2)' }}>Proveedor</th>
                  <th style={{ textAlign: 'right', fontSize: 12, padding: 10, color: 'var(--muted-2)' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => {
                  const result = resultsByIndex.get(idx)
                  const processed = Number(uploadStatus?.processed || 0)
                  const isPolling = Boolean(bulkUploadId)
                  const isProcessing = uploadStatus?.status === 'processing' || uploadStatus?.status === 'pending'
                  const disableRowActions = loading || (isPolling && isProcessing)

                  const statusText = result
                    ? (result.success ? 'Listo' : 'Error')
                    : (!isPolling ? 'Pendiente' : (idx < processed ? 'Procesado' : (idx === processed && isProcessing ? 'Procesando...' : 'Pendiente')))

                  const statusColor = result
                    ? (result.success ? 'var(--success)' : 'var(--danger)')
                    : (statusText === 'Procesando...' ? 'var(--primary)' : 'var(--muted-2)')

                  return (
                    <tr key={r.id} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: 10, width: 140 }}>
                        <div style={{ display: 'grid', gap: 4 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: statusColor }}>{statusText}</div>
                          {result && !result.success && result.error ? (
                            <div style={{ fontSize: 11, color: 'var(--danger)' }}>{String(result.error)}</div>
                          ) : null}
                        </div>
                      </td>
                      <td style={{ padding: 10 }}>{r.file?.name}</td>
                      <td style={{ padding: 10 }}>
                        <LabeledSelect
                          label=""
                          value={r.supplierId}
                          onChange={(e) => {
                            const value = e.target.value
                            setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, supplierId: value } : x)))
                          }}
                          required
                        >
                          <option value="">Selecciona un proveedor</option>
                          {suppliers.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </LabeledSelect>
                      </td>
                      <td style={{ padding: 10, textAlign: 'right' }}>
                        <ActionButton
                          variant="danger"
                          disabled={disableRowActions}
                          onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
                        >
                          Quitar
                        </ActionButton>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <ActionButton disabled={loading} onClick={onClose}>
            Cancelar
          </ActionButton>
          <ActionButton
            variant="primary"
            disabled={loading || !canSubmit || (bulkUploadId && uploadStatus?.status !== 'completed' && uploadStatus?.status !== 'failed')}
            onClick={async () => {
              if (uploadStatus?.status === 'completed' || uploadStatus?.status === 'failed') {
                reset()
                return
              }
              try {
                const result = await onSubmit(rows)
                if (result?.bulkUploadId) {
                  setBulkUploadId(result.bulkUploadId)
                }
              } catch {
              }
            }}
          >
            {loading ? 'Subiendo...' : 
             uploadStatus?.status === 'completed' ? 'Limpiar y subir más' :
             uploadStatus?.status === 'failed' ? 'Reintentar' :
             bulkUploadId ? 'Procesando...' : 
             `Subir ${rows.length} catálogos`}
          </ActionButton>
        </div>
      </div>
    </Modal>
  )
}
