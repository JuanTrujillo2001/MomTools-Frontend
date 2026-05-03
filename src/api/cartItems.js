import { apiFetch, apiFetchRaw } from './client'

export async function listCartItems() {
  return apiFetch('/cart_items')
}

export async function addCartItems({ catalogItemIds, quantity = 1 }) {
  return apiFetch('/cart_items', {
    method: 'POST',
    body: JSON.stringify({ catalog_item_ids: catalogItemIds, quantity }),
  })
}

export async function updateCartItem(cartItemId, { quantity, status }) {
  const payload = {}
  if (quantity !== undefined) payload.quantity = quantity
  if (status !== undefined) payload.status = status

  return apiFetch(`/cart_items/${cartItemId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function deleteCartItem(cartItemId) {
  return apiFetch(`/cart_items/${cartItemId}`, {
    method: 'DELETE',
  })
}

export async function exportCartToExcel({ supplierId, status } = {}) {
  const params = new URLSearchParams()
  if (supplierId && supplierId !== 'all') params.set('supplier_id', String(supplierId))
  if (status && status !== 'pending') params.set('status', String(status))

  const qs = params.toString()
  const response = await apiFetchRaw(`/cart_items/export${qs ? `?${qs}` : ''}`)

  if (!response.ok) {
    throw new Error('Error al exportar')
  }

  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lista_compras_${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(a)
  a.click()
  window.URL.revokeObjectURL(url)
  a.remove()
}
