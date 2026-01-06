import { apiFetch } from './client'

export async function listCatalogTypes() {
  return apiFetch('/catalog_types')
}

export async function listCatalogs() {
  return apiFetch('/catalogs')
}

export async function getCatalog(id) {
  return apiFetch(`/catalogs/${id}`)
}

export async function createCatalog({ name, catalogTypeId, file }) {
  const form = new FormData()
  form.append('name', name)
  form.append('catalog_type_id', String(catalogTypeId))
  if (file) form.append('file', file)

  return apiFetch('/catalogs', {
    method: 'POST',
    body: form,
    headers: {},
  })
}

export async function deleteCatalog(catalogId) {
  return apiFetch(`/catalogs/${catalogId}`, {
    method: 'DELETE',
  })
}

export async function listSheetConfigs(catalogId) {
  return apiFetch(`/catalogs/${catalogId}/sheet_configs`)
}

export async function createSheetConfig(catalogId, sheetConfig) {
  return apiFetch(`/catalogs/${catalogId}/sheet_configs`, {
    method: 'POST',
    body: JSON.stringify({ sheet_config: sheetConfig }),
  })
}

export async function updateSheetConfig(catalogId, sheetConfigId, sheetConfig) {
  return apiFetch(`/catalogs/${catalogId}/sheet_configs/${sheetConfigId}`, {
    method: 'PATCH',
    body: JSON.stringify({ sheet_config: sheetConfig }),
  })
}

export async function deleteSheetConfig(catalogId, sheetConfigId) {
  return apiFetch(`/catalogs/${catalogId}/sheet_configs/${sheetConfigId}`, {
    method: 'DELETE',
  })
}

export async function searchCode({ q, mode = 'exact', searchBy = 'code', limit = 200 } = {}) {
  const params = new URLSearchParams({
    q: q || '',
    mode: mode || 'exact',
    search_by: searchBy || 'code',
    limit: String(limit || 200),
  })
  return apiFetch(`/search?${params.toString()}`)
}

export async function exportSearchToExcel({ q, mode = 'exact', searchBy = 'code', limit = 1000 } = {}) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
  const token = localStorage.getItem('token')
  
  const params = new URLSearchParams({
    q: q || '',
    mode: mode || 'exact',
    search_by: searchBy || 'code',
    limit: String(limit || 1000),
  })

  const response = await fetch(`${API_BASE_URL}/search/export?${params.toString()}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error('Error al exportar')
  }

  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `busqueda_${q}_${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(a)
  a.click()
  window.URL.revokeObjectURL(url)
  a.remove()
}
