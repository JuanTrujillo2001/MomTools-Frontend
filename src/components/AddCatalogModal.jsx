import ActionButton from './ActionButton'
import Modal from './Modal'

export default function AddCatalogModal({
  open,
  onClose,
  loading,
  catalogTypes,
  newCatalogName,
  setNewCatalogName,
  newCatalogTypeId,
  setNewCatalogTypeId,
  setNewCatalogFile,
  onSubmit,
}) {
  return (
    <Modal title="Agregar catálogo" open={open} onClose={onClose} width="500px" maxWidth="90vw" height="auto" maxHeight="90vh">
      <form onSubmit={onSubmit}>
        <div style={{ display: 'grid', gap: 12 }}>
          <label>
            Nombre
            <input
              value={newCatalogName}
              onChange={(e) => setNewCatalogName(e.target.value)}
              required
              style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
          </label>

          <label>
            Tipo
            <select
              value={newCatalogTypeId}
              onChange={(e) => setNewCatalogTypeId(e.target.value)}
              required
              style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1' }}
            >
              <option value="">Selecciona un tipo</option>
              {catalogTypes.map((ct) => (
                <option key={ct.id} value={ct.id}>
                  {ct.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Archivo
            <input
              type="file"
              onChange={(e) => setNewCatalogFile(e.target.files?.[0] || null)}
              required
              style={{ width: '100%', padding: 10, marginTop: 6, borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
          </label>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <ActionButton type="button" disabled={loading} onClick={onClose}>
              Cancelar
            </ActionButton>
            <ActionButton type="submit" variant="primary" disabled={loading} style={{ minWidth: 120 }}>
              {loading ? 'Subiendo...' : 'Crear catálogo'}
            </ActionButton>
          </div>
        </div>
      </form>
    </Modal>
  )
}
