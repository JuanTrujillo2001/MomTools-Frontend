import { useEffect, useMemo, useRef, useState } from 'react'
import ActionButton from './ActionButton'
import { LabeledSelect } from './FormFields'

export default function CartSection({
  cartItems,
  loading,
  loaded,
  searched,
  onSearchedChange,
  onRefresh,
  onUpdateQuantity,
  onDelete,
  onExport,
  onMarkOrdered,
}) {
  const [editingQty, setEditingQty] = useState({})
  const [supplierFilterId, setSupplierFilterId] = useState('all')
  const [statusFilter, setStatusFilter] = useState('pending')

  const prevFiltersRef = useRef({ supplierFilterId: 'all', statusFilter: 'pending' })

  useEffect(() => {
    const prev = prevFiltersRef.current
    const changed = prev.supplierFilterId !== supplierFilterId || prev.statusFilter !== statusFilter

    if (changed && searched && onSearchedChange) {
      onSearchedChange(false)
    }

    prevFiltersRef.current = { supplierFilterId, statusFilter }
  }, [supplierFilterId, statusFilter, searched, onSearchedChange])

  const supplierOptions = useMemo(() => {
    const map = new Map()
    ;(cartItems || []).forEach((ci) => {
      if (ci?.supplier?.id) {
        map.set(String(ci.supplier.id), ci.supplier.name || String(ci.supplier.id))
      }
    })
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => String(a.name).localeCompare(String(b.name)))
  }, [cartItems])

  const filteredItems = useMemo(() => {
    let items = Array.isArray(cartItems) ? cartItems.slice() : []

    if (supplierFilterId !== 'all') {
      items = items.filter((ci) => String(ci.supplier_id) === String(supplierFilterId))
    }

    if (statusFilter === 'pending') {
      items = items.filter((ci) => Number(ci.status) !== 1)
    } else if (statusFilter === 'ordered') {
      items = items.filter((ci) => Number(ci.status) === 1)
    }

    items.sort((a, b) => {
      const ao = Number(a.status) === 1
      const bo = Number(b.status) === 1
      if (ao !== bo) return ao ? 1 : -1
      if (!ao) return 0
      const ad = a.ordered_at ? new Date(a.ordered_at).getTime() : 0
      const bd = b.ordered_at ? new Date(b.ordered_at).getTime() : 0
      return bd - ad
    })

    return items
  }, [cartItems, supplierFilterId, statusFilter])

  const canExport = loaded && Array.isArray(filteredItems) && filteredItems.length > 0

  const groups = useMemo(() => {
    const bySupplier = new Map()
    ;(filteredItems || []).forEach((ci) => {
      const supplierId = ci.supplier_id || 'none'
      if (!bySupplier.has(supplierId)) {
        bySupplier.set(supplierId, { supplier: ci.supplier || null, items: [] })
      }
      bySupplier.get(supplierId).items.push(ci)
    })
    return Array.from(bySupplier.values()).sort((a, b) => {
      const an = String(a.supplier?.name || 'Sin proveedor')
      const bn = String(b.supplier?.name || 'Sin proveedor')
      return an.localeCompare(bn)
    })
  }, [cartItems])

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
        <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Filtro de lista de compras</h2>

        <div
          style={{
            display: 'grid',
            gap: 10,
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            alignItems: 'end',
          }}
        >
          <LabeledSelect value={supplierFilterId} onChange={(e) => setSupplierFilterId(e.target.value)} label="Proveedor">
            <option value="all">Todos</option>
            {supplierOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </LabeledSelect>

          <LabeledSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} label="Estado">
            <option value="pending">Pendiente</option>
            <option value="ordered">Ordenado</option>
            <option value="all">Todos</option>
          </LabeledSelect>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
          <ActionButton
            type="button"
            variant="primary"
            disabled={loading}
            style={{ minWidth: 140 }}
            onClick={async () => {
              if (onSearchedChange) onSearchedChange(true)
              await onRefresh()
            }}
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </ActionButton>
          <ActionButton
            type="button"
            disabled={loading || !onExport || !canExport}
            style={{ minWidth: 140 }}
            onClick={() => onExport({ supplierId: supplierFilterId, status: statusFilter })}
          >
            Exportar Excel
          </ActionButton>
        </div>
      </section>

      {searched && loaded && (!filteredItems || filteredItems.length === 0) && !loading ? (
        <section style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
          <p>No hay items en la lista de compras.</p>
        </section>
      ) : null}

      {groups.map((g) => (
        <section
          key={g.supplier?.id || 'none'}
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}
        >
          <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>{g.supplier?.name || 'Sin proveedor'}</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th style={{ width: 140, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Código</th>
                  <th style={{ width: 520, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Descripción</th>
                  <th style={{ width: 120, textAlign: 'left', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Cantidad</th>
                  <th style={{ width: 120, textAlign: 'right', fontSize: 12, paddingBottom: 8, color: 'var(--muted-2)' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {g.items.map((ci) => {
                  const item = ci.catalog_item || {}
                  const key = String(ci.id)
                  const value = editingQty[key] ?? String(ci.quantity ?? 1)
                  const ordered = Number(ci.status) === 1

                  return (
                    <tr key={ci.id} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: '12px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.code}
                      </td>
                      <td style={{ padding: '12px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.description || ''}
                        {ordered && ci.ordered_at ? (
                          <div style={{ fontSize: 12, color: 'var(--muted-2)', marginTop: 4 }}>
                            Ordenado el {new Date(ci.ordered_at).toLocaleString()}
                          </div>
                        ) : null}
                      </td>
                      <td style={{ padding: '12px 0' }}>
                        <input
                          value={value}
                          disabled={loading || ordered}
                          onChange={(e) => setEditingQty((prev) => ({ ...prev, [key]: e.target.value }))}
                          style={{ width: 100, padding: '8px 0 8px 8px' }}
                        />
                      </td>
                      <td style={{ padding: '12px 0', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                          <ActionButton
                            disabled={loading || ordered}
                            onClick={async () => {
                              const next = parseInt(editingQty[key] ?? ci.quantity, 10)
                              if (!Number.isFinite(next) || next <= 0) return
                              await onUpdateQuantity(ci.id, next)
                              setEditingQty((prev) => {
                                const copy = { ...prev }
                                delete copy[key]
                                return copy
                              })
                            }}
                          >
                            Guardar
                          </ActionButton>
                          <ActionButton
                            disabled={loading || ordered || !onMarkOrdered}
                            onClick={() => onMarkOrdered(ci)}
                          >
                            Marcar ordenado
                          </ActionButton>
                          <ActionButton variant="danger" disabled={loading || ordered} onClick={() => onDelete(ci)}>
                            Eliminar
                          </ActionButton>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  )
}
