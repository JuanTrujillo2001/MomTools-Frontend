import ActionButton from './ActionButton'
import Modal from './Modal'
import { LabeledInput, LabeledSelect } from './FormFields'

export default function AddCatalogModal({
  open,
  onClose,
  loading,
  suppliers,
  newSupplierId,
  setNewSupplierId,
  setNewCatalogFile,
  onSubmit,
}) {
  return (
    <Modal title="Agregar catálogo" open={open} onClose={onClose} width="500px" maxWidth="90vw" height="auto" maxHeight="90vh">
      <form onSubmit={onSubmit}>
        <div style={{ display: 'grid', gap: 12 }}>
          <LabeledSelect
            label="Proveedor"
            value={newSupplierId}
            onChange={(e) => setNewSupplierId(e.target.value)}
            required
          >
            <option value="">Selecciona un proveedor</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </LabeledSelect>

          <label>
            Archivo
            <input
              type="file"
              onChange={(e) => setNewCatalogFile(e.target.files?.[0] || null)}
              required
              style={{
                width: '100%',
                padding: 10,
                marginTop: 6,
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                boxSizing: 'border-box',
              }}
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
