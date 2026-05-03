import ActionButton from './ActionButton'
import Modal from './Modal'
import { LabeledInput, LabeledSelect } from './FormFields'

export default function CatalogConfigModal({
  open,
  onClose,
  loading,
  catalogs,
  selectedCatalogId,
  setSelectedCatalogId,
  selectedCatalog,
  showAddConfigForm,
  setShowAddConfigForm,
  sheetName,
  setSheetName,
  codeColumns,
  setCodeColumns,
  descriptionColumns,
  setDescriptionColumns,
  priceColumns,
  setPriceColumns,
  brandColumns,
  setBrandColumns,
  onCreateSheetConfig,
  sheetConfigs,
  editingSheetConfigIds,
  getSheetConfigRefs,
  startEditSheetConfig,
  cancelEditSheetConfig,
  onUpdateSheetConfig,
  onDeleteSheetConfig,
  parseColumns,
}) {
  const canCreateSheetConfig = parseColumns(codeColumns).length > 0 && parseColumns(priceColumns).length > 0

  function getCatalogLabel(c) {
    const fileName = String(c?.file_name || '').trim()
    if (!fileName) return `Catálogo ${c?.id || ''}`.trim()
    const base = fileName.replace(/\.[^/.]+$/, '')
    return base || fileName
  }

  return (
    <Modal title="Configuración del catálogo" open={open} onClose={onClose} width="1100px" maxWidth="95vw" height="auto" maxHeight="90vh">
      <div style={{ position: 'relative' }}>
        {loading && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(2, 6, 23, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1,
            }}
          >
            <div
              style={{
                padding: '10px 16px',
                borderRadius: 999,
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-contrast)',
                fontSize: 13,
              }}
            >
              Procesando hoja, esto puede tardar unos minutos...
            </div>
          </div>
        )}
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr auto' }}>
            <LabeledSelect
              label="Catálogo"
              value={selectedCatalogId}
              onChange={(e) => setSelectedCatalogId(e.target.value)}
            >
              <option value="">Selecciona un catálogo</option>
              {catalogs.map((c) => (
                <option key={c.id} value={c.id}>
                  {getCatalogLabel(c)}
                </option>
              ))}
            </LabeledSelect>

            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
              <ActionButton disabled={loading || !selectedCatalogId} onClick={() => setShowAddConfigForm((v) => !v)}>
                + Agregar config
              </ActionButton>
            </div>
          </div>

          {showAddConfigForm ? (
            <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 14 }}>
              <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>Nueva configuración (SheetConfig)</h4>
              <form
                onSubmit={async (e) => {
                  if (!canCreateSheetConfig) {
                    e.preventDefault()
                    return
                  }
                  await onCreateSheetConfig(e)
                  setShowAddConfigForm(false)
                }}
              >
                <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
                  <LabeledInput
                    label="Nombre de hoja"
                    value={sheetName}
                    onChange={(e) => setSheetName(e.target.value)}
                  />

                  <LabeledInput
                    label="Columnas de código (coma)"
                    value={codeColumns}
                    onChange={(e) => setCodeColumns(e.target.value)}
                    placeholder="A,B"
                  />

                  <LabeledInput
                    label="Columnas de descripción (coma)"
                    value={descriptionColumns}
                    onChange={(e) => setDescriptionColumns(e.target.value)}
                    placeholder="D,E"
                  />

                  <LabeledInput
                    label="Columnas de precio (coma)"
                    value={priceColumns}
                    onChange={(e) => setPriceColumns(e.target.value)}
                    placeholder="G,H"
                  />

                  <LabeledInput
                    label="Columnas de marca (coma, opcional)"
                    value={brandColumns}
                    onChange={(e) => setBrandColumns(e.target.value)}
                    placeholder="I"
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 12 }}>
                  <ActionButton disabled={loading} onClick={() => setShowAddConfigForm(false)}>
                    Cancelar
                  </ActionButton>
                  <ActionButton type="submit" variant="primary" disabled={loading || !canCreateSheetConfig}>
                    {loading ? 'Guardando...' : 'Crear'}
                  </ActionButton>
                </div>
              </form>
            </section>
          ) : null}

          <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 14 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>SheetConfigs actuales</h4>

            {sheetConfigs.length === 0 ? (
              <p>No hay configuraciones aún.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <thead>
                  <tr>
                    <th style={{ width: 200, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Hoja</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Código</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Desc</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Precio</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Marca</th>
                    <th style={{ width: 160, textAlign: 'right', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {sheetConfigs.map((sc) => {
                    const isEditing = Boolean(editingSheetConfigIds[sc.id])
                    const refs = getSheetConfigRefs(sc.id)

                    return (
                      <tr key={sc.id} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 0' }}>
                          {isEditing ? (
                            <input
                              defaultValue={String(sc.sheet_name ?? '')}
                              ref={(el) => {
                                refs.sheet_name = el
                              }}
                              style={{ width: '90%', padding: '8px 0 8px 8px' }}
                            />
                          ) : (
                            <div style={{ width: '90%', padding: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {sc.sheet_name}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '10px 0' }}>
                          {isEditing ? (
                            <input
                              defaultValue={(sc.code_columns || []).join(', ')}
                              ref={(el) => {
                                refs.code_columns = el
                              }}
                              style={{ width: '90%', padding: '8px 0 8px 8px' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '90%',
                                padding: 8,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {(sc.code_columns || []).join(', ')}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '10px 0' }}>
                          {isEditing ? (
                            <input
                              defaultValue={(sc.description_columns || []).join(', ')}
                              ref={(el) => {
                                refs.description_columns = el
                              }}
                              style={{ width: '90%', padding: '8px 0 8px 8px' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '90%',
                                padding: 8,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {(sc.description_columns || []).join(', ')}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '10px 0' }}>
                          {isEditing ? (
                            <input
                              defaultValue={(sc.price_columns || []).join(', ')}
                              ref={(el) => {
                                refs.price_columns = el
                              }}
                              style={{ width: '90%', padding: '8px 0 8px 8px' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '90%',
                                padding: 8,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {(sc.price_columns || []).join(', ')}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '10px 0' }}>
                          {isEditing ? (
                            <input
                              defaultValue={(sc.brand_columns || []).join(', ')}
                              ref={(el) => {
                                refs.brand_columns = el
                              }}
                              style={{ width: '90%', padding: '8px 0 8px 8px' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '90%',
                                padding: 8,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {(sc.brand_columns || []).join(', ')}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '10px 0', textAlign: 'right' }}>
                          {isEditing ? (
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                              <ActionButton disabled={loading} onClick={() => cancelEditSheetConfig(sc.id)}>
                                Cancelar
                              </ActionButton>
                              <ActionButton
                                variant="primary"
                                disabled={loading}
                                onClick={async () => {
                                  const sheetNameText = refs.sheet_name?.value ?? ''
                                  const codeText = refs.code_columns?.value ?? ''
                                  const descText = refs.description_columns?.value ?? ''
                                  const priceText = refs.price_columns?.value ?? ''
                                  const brandText = refs.brand_columns?.value ?? ''

                                  const codeCols = parseColumns(codeText)
                                  const priceCols = parseColumns(priceText)
                                  if (codeCols.length === 0 || priceCols.length === 0) return

                                  await onUpdateSheetConfig({
                                    id: sc.id,
                                    sheet_name: sheetNameText,
                                    code_columns: codeCols,
                                    description_columns: parseColumns(descText),
                                    price_columns: priceCols,
                                    brand_columns: parseColumns(brandText),
                                  })
                                  cancelEditSheetConfig(sc.id)
                                }}
                              >
                                Guardar
                              </ActionButton>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                              <ActionButton
                                disabled={loading}
                                onClick={() => {
                                  setShowAddConfigForm(false)
                                  startEditSheetConfig(sc)
                                }}
                              >
                                Editar
                              </ActionButton>
                              <ActionButton variant="danger" disabled={loading} onClick={() => onDeleteSheetConfig(sc)}>
                                Eliminar
                              </ActionButton>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>
    </Modal>
  )
}
