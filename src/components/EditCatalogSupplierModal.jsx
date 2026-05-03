import ActionButton from './ActionButton'

export default function EditCatalogSupplierModal({ open, loading, suppliers, catalog, supplierId, setSupplierId, onSave, onClose }) {
  if (!open) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.55)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
        zIndex: 9999,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 560,
          background: 'var(--surface)',
          borderRadius: 14,
          padding: 18,
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>Editar proveedor</h3>
          <ActionButton disabled={loading} onClick={onClose}>
            Cerrar
          </ActionButton>
        </div>

        <div style={{ marginTop: 12, fontSize: 13, color: 'var(--muted-2)' }}>
          Catálogo: {catalog?.file_name || (catalog?.file_attached ? 'Archivo adjunto' : 'Sin archivo')}
        </div>

        <div style={{ marginTop: 14 }}>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted-2)', marginBottom: 6 }}>Proveedor</label>
          <select
            value={supplierId}
            disabled={loading}
            onChange={(e) => setSupplierId(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text)',
            }}
          >
            <option value="">Sin proveedor</option>
            {(suppliers || []).map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <ActionButton disabled={loading} onClick={onClose}>
            Cancelar
          </ActionButton>
          <ActionButton variant="primary" disabled={loading} onClick={onSave}>
            {loading ? 'Guardando...' : 'Guardar'}
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
