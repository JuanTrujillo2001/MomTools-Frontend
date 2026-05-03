import { apiFetch } from './client'

export async function listSuppliers() {
  return apiFetch('/suppliers')
}

export async function createSupplier(payload) {
  return apiFetch('/suppliers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ supplier: payload }),
  })
}

export async function updateSupplier(id, payload) {
  return apiFetch(`/suppliers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ supplier: payload }),
  })
}

export async function deleteSupplier(id) {
  return apiFetch(`/suppliers/${id}`, {
    method: 'DELETE',
  })
}
