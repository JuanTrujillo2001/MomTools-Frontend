import { useMemo, useState } from 'react'
import ActionButton from './ActionButton'
import { LabeledInput } from './FormFields'

export default function SuppliersSection({
  suppliers,
  loading,
  newSupplierName,
  setNewSupplierName,
  newSupplierPhone,
  setNewSupplierPhone,
  newSupplierEmail,
  setNewSupplierEmail,
  onCreateSupplier,
  onUpdateSupplier,
  onDeleteSupplier,
}) {
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editEmail, setEditEmail] = useState('')

  const sortedSuppliers = useMemo(() => {
    return [...(suppliers || [])].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
  }, [suppliers])

  function startEdit(s) {
    setEditingId(s.id)
    setEditName(String(s.name || ''))
    setEditPhone(String(s.phone || ''))
    setEditEmail(String(s.email || ''))
  }

  function cancelEdit() {
    setEditingId(null)
    setEditName('')
    setEditPhone('')
    setEditEmail('')
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Proveedores</h3>

        <form onSubmit={onCreateSupplier}>
          <div
            style={{
              display: 'grid',
              gap: 10,
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              alignItems: 'end',
            }}
          >
            <LabeledInput label="Nombre" value={newSupplierName} onChange={(e) => setNewSupplierName(e.target.value)} required />
            <LabeledInput label="Teléfono" value={newSupplierPhone} onChange={(e) => setNewSupplierPhone(e.target.value)} />
            <LabeledInput label="Email" value={newSupplierEmail} onChange={(e) => setNewSupplierEmail(e.target.value)} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
            <ActionButton type="submit" variant="primary" disabled={loading || !newSupplierName.trim()} style={{ minWidth: 140 }}>
              {loading ? 'Guardando...' : 'Crear proveedor'}
            </ActionButton>
          </div>
        </form>
      </section>

      <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Lista</h3>

        {sortedSuppliers.length === 0 ? (
          <p>No hay proveedores todavía.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th style={{ width: 260, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Nombre</th>
                  <th style={{ width: 180, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Teléfono</th>
                  <th style={{ width: 260, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Email</th>
                  <th style={{ width: 180, textAlign: 'right', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sortedSuppliers.map((s) => {
                  const isEditing = String(editingId) === String(s.id)

                  return (
                    <tr key={s.id} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: '12px 0' }}>
                        {isEditing ? (
                          <input value={editName} onChange={(e) => setEditName(e.target.value)} style={{ width: '95%', padding: '8px 0 8px 8px' }} />
                        ) : (
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                        )}
                      </td>
                      <td style={{ padding: '12px 0' }}>
                        {isEditing ? (
                          <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} style={{ width: '95%', padding: '8px 0 8px 8px' }} />
                        ) : (
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.phone || ''}</div>
                        )}
                      </td>
                      <td style={{ padding: '12px 0' }}>
                        {isEditing ? (
                          <input value={editEmail} onChange={(e) => setEditEmail(e.target.value)} style={{ width: '95%', padding: '8px 0 8px 8px' }} />
                        ) : (
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.email || ''}</div>
                        )}
                      </td>
                      <td style={{ padding: '12px 0', textAlign: 'right' }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <ActionButton disabled={loading} onClick={cancelEdit}>
                              Cancelar
                            </ActionButton>
                            <ActionButton
                              variant="primary"
                              disabled={loading || !editName.trim()}
                              onClick={async () => {
                                await onUpdateSupplier(s.id, {
                                  name: editName.trim(),
                                  phone: editPhone.trim() || null,
                                  email: editEmail.trim() || null,
                                })
                                cancelEdit()
                              }}
                            >
                              Guardar
                            </ActionButton>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <ActionButton disabled={loading} onClick={() => startEdit(s)}>
                              Editar
                            </ActionButton>
                            <ActionButton variant="danger" disabled={loading} onClick={() => onDeleteSupplier(s)}>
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
          </div>
        )}
      </section>
    </div>
  )
}
