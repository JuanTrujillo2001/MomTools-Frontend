import { apiFetch, apiFetchRaw, API_BASE_URL } from './client'

export async function listCatalogs({ page = 1, perPage = 20 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })
  return apiFetch(`/catalogs?${params.toString()}`)
}

export async function getCatalog(id) {
  return apiFetch(`/catalogs/${id}`)
}

export async function createCatalog({ supplierId, catalogTypeId, file }) {
  const form = new FormData()
  form.append('supplier_id', String(supplierId))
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

export async function bulkCreateCatalogs(items) {
  const form = new FormData()
  const list = Array.isArray(items) ? items : []

  list.forEach((it, idx) => {
    if (it?.supplierId != null) form.append(`items[${idx}][supplier_id]`, String(it.supplierId))
    if (it?.file) form.append(`items[${idx}][file]`, it.file)
  })

  return apiFetch('/catalogs/bulk_create', {
    method: 'POST',
    body: form,
    headers: {},
  })
}

export async function downloadCatalogFile(catalogId, { format } = {}) {
  const params = new URLSearchParams()
  if (format) params.set('format', String(format))
  const suffix = params.toString() ? `?${params.toString()}` : ''
  return apiFetchRaw(`/catalogs/${catalogId}/download${suffix}`)
}

export async function updateCatalog(catalogId, payload) {
  return apiFetch(`/catalogs/${catalogId}`, {
    method: 'PATCH',
    body: JSON.stringify({ catalog: payload }),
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

export async function getBulkUploadStatus(bulkUploadId) {
  return apiFetch(`/bulk_uploads/${bulkUploadId}`)
}

export async function exportSearchToExcel({ q, mode = 'exact', searchBy = 'code', limit = 1000 } = {}) {
  const params = new URLSearchParams({
    q: q || '',
    mode: mode || 'exact',
    search_by: searchBy || 'code',
    limit: String(limit || 1000),
  })

  const response = await apiFetchRaw(`/search/export?${params.toString()}`)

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
