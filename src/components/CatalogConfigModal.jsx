import ActionButton from './ActionButton'
import Modal from './Modal'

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
  return (
    <Modal title="Configuración del catálogo" open={open} onClose={onClose} width="900px" maxWidth="95vw" height="auto" maxHeight="90vh">
      <div style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr auto' }}>
          <label style={{ display: 'block' }}>
            Catálogo
            <select
              value={selectedCatalogId}
              onChange={(e) => setSelectedCatalogId(e.target.value)}
              style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1' }}
            >
              <option value="">Selecciona un catálogo</option>
              {catalogs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
            <ActionButton disabled={loading || !selectedCatalogId} onClick={() => setShowAddConfigForm((v) => !v)}>
              + Agregar config
            </ActionButton>
          </div>
        </div>

        {selectedCatalog ? (
          <div style={{ fontSize: 13, color: '#475569' }}>
            {selectedCatalog.name} ({selectedCatalog.catalog_type?.name})
          </div>
        ) : null}

        <div style={{ display: 'grid', gap: 16 }}>
          {showAddConfigForm ? (
            <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
              <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>Nueva configuración (SheetConfig)</h4>
              <form
                onSubmit={async (e) => {
                  await onCreateSheetConfig(e)
                  setShowAddConfigForm(false)
                }}
              >
                <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
                  <label>
                    Nombre de hoja
                    <input
                      value={sheetName}
                      onChange={(e) => setSheetName(e.target.value)}
                      style={{ width: '100%', padding: 10, marginTop: 6 }}
                    />
                  </label>

                  <label>
                    Columnas de código (coma)
                    <input
                      value={codeColumns}
                      onChange={(e) => setCodeColumns(e.target.value)}
                      placeholder="A,B"
                      style={{ width: '100%', padding: 10, marginTop: 6 }}
                    />
                  </label>

                  <label>
                    Columnas de descripción (coma)
                    <input
                      value={descriptionColumns}
                      onChange={(e) => setDescriptionColumns(e.target.value)}
                      placeholder="D,E"
                      style={{ width: '100%', padding: 10, marginTop: 6 }}
                    />
                  </label>

                  <label>
                    Columnas de precio (coma)
                    <input
                      value={priceColumns}
                      onChange={(e) => setPriceColumns(e.target.value)}
                      placeholder="F,G"
                      style={{ width: '100%', padding: 10, marginTop: 6 }}
                    />
                  </label>
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 12 }}>
                  <ActionButton disabled={loading} onClick={() => setShowAddConfigForm(false)}>
                    Cancelar
                  </ActionButton>
                  <ActionButton type="submit" variant="primary" disabled={loading}>
                    {loading ? 'Guardando...' : 'Crear'}
                  </ActionButton>
                </div>
              </form>
            </section>
          ) : null}

          <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>SheetConfigs actuales</h4>

            {sheetConfigs.length === 0 ? (
              <p>No hay configuraciones aún.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <thead>
                  <tr>
                    <th style={{ width: 200, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Hoja</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Código</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Desc</th>
                    <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Precio</th>
                    <th style={{ width: 100, textAlign: 'right', fontSize: 12, paddingBottom: 8, color: '#475569' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {sheetConfigs.map((sc) => {
                    const isEditing = Boolean(editingSheetConfigIds[sc.id])
                    const refs = getSheetConfigRefs(sc.id)

                    return (
                      <tr key={sc.id} style={{ borderTop: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '10px 0' }}>
                          {isEditing ? (
                            <input
                              defaultValue={String(sc.sheet_name ?? '')}
                              ref={(el) => {
                                refs.sheet_name = el
                              }}
                              style={{ width: '90%', padding: 8 }}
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
                              style={{ width: '90%', padding: 8 }}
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
                              style={{ width: '90%', padding: 8 }}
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
                              style={{ width: '90%', padding: 8 }}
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

                                  await onUpdateSheetConfig({
                                    id: sc.id,
                                    sheet_name: sheetNameText,
                                    code_columns: parseColumns(codeText),
                                    description_columns: parseColumns(descText),
                                    price_columns: parseColumns(priceText),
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
