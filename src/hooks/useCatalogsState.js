import { useEffect, useMemo, useRef, useState } from 'react'
import {
  createSheetConfig,
  bulkCreateCatalogs,
  deleteCatalog,
  deleteSheetConfig,
  downloadCatalogFile,
  listCatalogs,
  listSheetConfigs,
  updateCatalog,
  updateSheetConfig,
} from '../api/catalogs'
import { createSupplier, deleteSupplier, listSuppliers, updateSupplier } from '../api/suppliers'

export default function useCatalogsState({ enabled, setLocalError, setLoading }) {
  const [catalogs, setCatalogs] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [selectedCatalogId, setSelectedCatalogId] = useState('')
  const [sheetConfigs, setSheetConfigs] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [totalCount, setTotalCount] = useState(0)

  const [catalogSupplierIdFilter, setCatalogSupplierIdFilter] = useState('')
  const [catalogFileQuery, setCatalogFileQuery] = useState('')
  const [debouncedCatalogFileQuery, setDebouncedCatalogFileQuery] = useState('')

  const selectedCatalog = useMemo(
    () => catalogs.find((c) => String(c.id) === String(selectedCatalogId)) || null,
    [catalogs, selectedCatalogId]
  )

  const [newSupplierName, setNewSupplierName] = useState('')
  const [newSupplierPhone, setNewSupplierPhone] = useState('')
  const [newSupplierEmail, setNewSupplierEmail] = useState('')

  const [sheetName, setSheetName] = useState('')
  const [codeColumns, setCodeColumns] = useState('A')
  const [descriptionColumns, setDescriptionColumns] = useState('')
  const [priceColumns, setPriceColumns] = useState('')
  const [brandColumns, setBrandColumns] = useState('')

  const [showAddConfigForm, setShowAddConfigForm] = useState(false)
  const [editingSheetConfigIds, setEditingSheetConfigIds] = useState({})
  const sheetConfigInputRefs = useRef({})
  const initialLoadRef = useRef(false)

  useEffect(() => {
    if (!enabled || initialLoadRef.current) return
    initialLoadRef.current = true

    const loadInitialData = async () => {
      try {
        const [catalogsData, suppliersList] = await Promise.all([
          listCatalogs({ page: 1, perPage: 20 }),
          listSuppliers(),
        ])

        const catalogsList = catalogsData.catalogs || []
        const pagination = catalogsData.pagination || {}
        
        setCatalogs(catalogsList)
        setSuppliers(suppliersList)
        setCurrentPage(pagination.current_page || 1)
        setHasMore(pagination.has_more || false)
        setTotalCount(pagination.total_count || 0)
        
        if (!selectedCatalogId && catalogsList.length > 0) {
          setSelectedCatalogId(String(catalogsList[0].id))
        }
      } catch (e) {
        setLocalError(e.message)
      }
    }

    loadInitialData()
  }, [enabled])

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedCatalogFileQuery(catalogFileQuery)
    }, 250)
    return () => clearTimeout(t)
  }, [catalogFileQuery])

  useEffect(() => {
    if (!enabled) return

    const load = async () => {
      try {
        const catalogsData = await listCatalogs({
          page: 1,
          perPage: 20,
          supplierId: catalogSupplierIdFilter,
          q: debouncedCatalogFileQuery,
        })

        const catalogsList = catalogsData.catalogs || []
        const pagination = catalogsData.pagination || {}

        setCatalogs(catalogsList)
        setCurrentPage(pagination.current_page || 1)
        setHasMore(pagination.has_more || false)
        setTotalCount(pagination.total_count || 0)

        setSelectedCatalogId(catalogsList.length > 0 ? String(catalogsList[0].id) : '')
      } catch (e) {
        setLocalError(e.message)
      }
    }

    load()
  }, [enabled, catalogSupplierIdFilter, debouncedCatalogFileQuery])

  async function onBulkCreateCatalogs(rows) {
    setLocalError('')
    setLoading(true)

    try {
      const payload = Array.isArray(rows) ? rows : []
      const res = await bulkCreateCatalogs(payload)
      
      // Backend now returns bulk_upload_id for polling
      return {
        bulkUploadId: res.bulk_upload_id,
        status: res.status,
        total: res.total,
        processed: res.processed
      }
    } catch (err) {
      setLocalError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  async function onDownloadCatalog(catalog, { format } = {}) {
    setLocalError('')
    setLoading(true)

    try {
      const pollDelayMs = 2500
      const maxAttempts = 60

      let response
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        response = await downloadCatalogFile(catalog.id, { format })

        if (response.status === 202) {
          await new Promise((r) => setTimeout(r, pollDelayMs))
          continue
        }

        break
      }

      if (!response) {
        throw new Error('Error al descargar')
      }

      if (response.status === 202) {
        throw new Error('La conversión está tardando demasiado. Intenta de nuevo en unos minutos.')
      }

      if (response.status === 422) {
        let message = 'No se pudo convertir el PDF a Excel'
        try {
          const data = await response.json()
          if (data?.error) message = String(data.error)
        } catch (e) {
        }
        throw new Error(message)
      }

      if (!response.ok) {
        let message = 'Error al descargar'
        try {
          const data = await response.json()
          if (data?.error) message = String(data.error)
        } catch (e) {
        }
        throw new Error(message)
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)

      const disposition = response.headers.get('content-disposition') || ''
      const match = disposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i)
      let filename = decodeURIComponent(match?.[1] || match?.[2] || '')

      // Fallback: use catalog file_name or excel_file_name
      if (!filename) {
        if (format === 'pdf' && catalog.file_name) {
          filename = catalog.file_name
        } else if (catalog.excel_file_name) {
          filename = catalog.excel_file_name
        } else if (catalog.file_name) {
          // If downloading Excel from PDF, change extension
          const baseName = catalog.file_name.replace(/\.[^.]+$/, '')
          filename = `${baseName}.xlsx`
        } else {
          filename = format === 'pdf' ? 'catalogo.pdf' : 'catalogo.xlsx'
        }
      }

      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      a.remove()
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function refreshSuppliers() {
    const suppliersList = await listSuppliers()
    setSuppliers(suppliersList)
  }

  async function refreshCatalogs() {
    const catalogsData = await listCatalogs({
      page: 1,
      perPage: 20,
      supplierId: catalogSupplierIdFilter,
      q: debouncedCatalogFileQuery,
    })
    const catalogsList = catalogsData.catalogs || []
    const pagination = catalogsData.pagination || {}
    
    setCatalogs(catalogsList)
    setCurrentPage(pagination.current_page || 1)
    setHasMore(pagination.has_more || false)
    setTotalCount(pagination.total_count || 0)
    
    if (selectedCatalogId) return
    if (catalogsList.length > 0) setSelectedCatalogId(String(catalogsList[0].id))
  }

  async function loadMoreCatalogs() {
    if (!hasMore) return
    
    try {
      const nextPage = currentPage + 1
      const catalogsData = await listCatalogs({
        page: nextPage,
        perPage: 20,
        supplierId: catalogSupplierIdFilter,
        q: debouncedCatalogFileQuery,
      })
      const newCatalogs = catalogsData.catalogs || []
      const pagination = catalogsData.pagination || {}
      
      setCatalogs(prev => [...prev, ...newCatalogs])
      setCurrentPage(pagination.current_page || nextPage)
      setHasMore(pagination.has_more || false)
      setTotalCount(pagination.total_count || 0)
    } catch (err) {
      setLocalError(err.message)
    }
  }

  async function onDeleteCatalog(catalog) {
    const ok = window.confirm(`¿Eliminar el catálogo del proveedor "${catalog.supplier?.name || 'Sin proveedor'}"?`)
    if (!ok) return

    setLocalError('')
    setLoading(true)

    try {
      await deleteCatalog(catalog.id)
      await refreshCatalogs()

      if (String(selectedCatalogId) === String(catalog.id)) {
        const next = catalogs.filter((c) => String(c.id) !== String(catalog.id))
        setSelectedCatalogId(next.length > 0 ? String(next[0].id) : '')
      }
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onUpdateCatalogSupplier(catalogId, supplierId) {
    setLocalError('')
    setLoading(true)
    try {
      await updateCatalog(catalogId, { supplier_id: supplierId || null })
      await refreshCatalogs()
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function openConfigModal(catalogId) {
    setSelectedCatalogId(String(catalogId))
    
    try {
      const configs = await listSheetConfigs(catalogId)
      setSheetConfigs(configs)
    } catch (e) {
      setLocalError(e.message)
    }
  }

  function startEditSheetConfig(sc) {
    setEditingSheetConfigIds((prev) => ({ ...prev, [sc.id]: true }))
  }

  function cancelEditSheetConfig(sheetConfigId) {
    setEditingSheetConfigIds((prev) => ({ ...prev, [sheetConfigId]: false }))
  }

  function getSheetConfigRefs(sheetConfigId) {
    if (!sheetConfigInputRefs.current[sheetConfigId]) {
      sheetConfigInputRefs.current[sheetConfigId] = {}
    }
    return sheetConfigInputRefs.current[sheetConfigId]
  }

  function parseColumns(value) {
    return value
      .split(',')
      .map((v) => v.trim().toUpperCase())
      .filter(Boolean)
  }

  async function onCreateSheetConfig(e) {
    e.preventDefault()
    setLocalError('')
    setLoading(true)

    try {
      if (!selectedCatalogId) throw new Error('Select a catalog first')

      const payload = {
        sheet_name: sheetName.trim(),
        code_columns: parseColumns(codeColumns),
        description_columns: parseColumns(descriptionColumns),
        price_columns: parseColumns(priceColumns),
        brand_columns: parseColumns(brandColumns),
      }

      await createSheetConfig(selectedCatalogId, payload)
      const configs = await listSheetConfigs(selectedCatalogId)
      setSheetConfigs(configs)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onUpdateSheetConfig(sc) {
    setLocalError('')
    setLoading(true)

    try {
      await updateSheetConfig(selectedCatalogId, sc.id, {
        sheet_name: sc.sheet_name,
        code_columns: sc.code_columns,
        description_columns: sc.description_columns,
        price_columns: sc.price_columns,
        brand_columns: sc.brand_columns,
      })
      const configs = await listSheetConfigs(selectedCatalogId)
      setSheetConfigs(configs)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onDeleteSheetConfig(sc) {
    setLocalError('')
    setLoading(true)
    try {
      if (!selectedCatalogId) throw new Error('Select a catalog first')
      await deleteSheetConfig(selectedCatalogId, sc.id)
      cancelEditSheetConfig(sc.id)
      const configs = await listSheetConfigs(selectedCatalogId)
      setSheetConfigs(configs)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onCreateSupplier(e) {
    e.preventDefault()
    setLocalError('')
    setLoading(true)
    try {
      await createSupplier({
        name: newSupplierName.trim(),
        phone: newSupplierPhone.trim() || null,
        email: newSupplierEmail.trim() || null,
      })
      setNewSupplierName('')
      setNewSupplierPhone('')
      setNewSupplierEmail('')
      await refreshSuppliers()
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onUpdateSupplier(supplierId, payload) {
    setLocalError('')
    setLoading(true)
    try {
      await updateSupplier(supplierId, payload)
      await refreshSuppliers()
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onDeleteSupplier(supplier) {
    const ok = window.confirm(`¿Eliminar proveedor "${supplier.name}"?`)
    if (!ok) return

    setLocalError('')
    setLoading(true)
    try {
      await deleteSupplier(supplier.id)
      await refreshSuppliers()
      await refreshCatalogs()
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return {
    catalogs,
    suppliers,
    selectedCatalogId,
    setSelectedCatalogId,
    sheetConfigs,
    selectedCatalog,
    hasMore,
    totalCount,
    loadMoreCatalogs,
    newSupplierName,
    setNewSupplierName,
    newSupplierPhone,
    setNewSupplierPhone,
    newSupplierEmail,
    setNewSupplierEmail,
    sheetName,
    setSheetName,
    codeColumns,
    setCodeColumns,
    descriptionColumns,
    setDescriptionColumns,
    priceColumns,
    setPriceColumns,
    brandColumns,
    setBrandColumns,
    showAddConfigForm,
    setShowAddConfigForm,
    editingSheetConfigIds,
    getSheetConfigRefs,
    startEditSheetConfig,
    cancelEditSheetConfig,
    onDeleteCatalog,
    onDownloadCatalog,
    onBulkCreateCatalogs,
    onUpdateCatalogSupplier,
    onCreateSheetConfig,
    onUpdateSheetConfig,
    onDeleteSheetConfig,
    onCreateSupplier,
    onUpdateSupplier,
    onDeleteSupplier,
    parseColumns,
    refreshCatalogs,
    refreshSuppliers,
    openConfigModal,
    catalogSupplierIdFilter,
    setCatalogSupplierIdFilter,
    catalogFileQuery,
    setCatalogFileQuery,
  }
}
