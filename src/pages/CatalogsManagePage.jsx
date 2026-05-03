import { useState } from 'react'
import BulkAddCatalogsModal from '../components/BulkAddCatalogsModal'
import CatalogConfigModal from '../components/CatalogConfigModal'
import CatalogsManageSection from '../components/CatalogsManageSection'
import EditCatalogSupplierModal from '../components/EditCatalogSupplierModal'
import useCatalogsState from '../hooks/useCatalogsState'

export default function CatalogsManagePage({ error }) {
  const [isBulkCatalogModalOpen, setIsBulkCatalogModalOpen] = useState(false)
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false)
  const [isEditCatalogSupplierModalOpen, setIsEditCatalogSupplierModalOpen] = useState(false)
  const [editingCatalogForSupplier, setEditingCatalogForSupplier] = useState(null)
  const [editingCatalogSupplierId, setEditingCatalogSupplierId] = useState('')

  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  const mergedError = localError || error

  const {
    catalogs,
    suppliers,
    selectedCatalogId,
    setSelectedCatalogId,
    sheetConfigs,
    selectedCatalog,
    hasMore,
    totalCount,
    loadMoreCatalogs,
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
    isEditingAllSheetConfigs,
    getSheetConfigRefs,
    startEditAllSheetConfigs,
    cancelEditAllSheetConfigs,
    onDeleteCatalog,
    onUpdateCatalogSupplier,
    onCreateSheetConfig,
    onDeleteSheetConfig,
    onBulkSaveSheetConfigs,
    parseColumns,
    refreshCatalogs,
    openConfigModal,
    onDownloadCatalog,
    onBulkCreateCatalogs,
    catalogSupplierIdFilter,
    setCatalogSupplierIdFilter,
    catalogFileQuery,
    setCatalogFileQuery,
  } = useCatalogsState({
    enabled: true,
    setLocalError,
    setLoading,
  })

  return (
    <div style={{ maxWidth: 1400, margin: '28px auto', padding: '0 16px', textAlign: 'left' }}>
      {mergedError ? <p style={{ color: 'crimson', marginTop: 12 }}>{mergedError}</p> : null}

      <CatalogsManageSection
        catalogs={catalogs}
        suppliers={suppliers}
        loading={loading}
        hasMore={hasMore}
        totalCount={totalCount}
        onLoadMore={loadMoreCatalogs}
        onBulkAddCatalogsClick={() => setIsBulkCatalogModalOpen(true)}
        supplierIdFilter={catalogSupplierIdFilter}
        setSupplierIdFilter={setCatalogSupplierIdFilter}
        fileQuery={catalogFileQuery}
        setFileQuery={setCatalogFileQuery}
        onDownloadExcel={(catalog) => onDownloadCatalog(catalog)}
        onDownloadPdf={(catalog) => onDownloadCatalog(catalog, { format: 'pdf' })}
        onEditSupplier={(catalog) => {
          setEditingCatalogForSupplier(catalog)
          setEditingCatalogSupplierId(catalog?.supplier_id ? String(catalog.supplier_id) : '')
          setIsEditCatalogSupplierModalOpen(true)
        }}
        onConfigureCatalog={(catalogId) => {
          setShowAddConfigForm(false)
          openConfigModal(catalogId)
          setIsConfigModalOpen(true)
        }}
        onDeleteCatalog={onDeleteCatalog}
      />

      <BulkAddCatalogsModal
        open={isBulkCatalogModalOpen}
        onClose={() => setIsBulkCatalogModalOpen(false)}
        loading={loading}
        suppliers={suppliers}
        onSubmit={async (rows) => {
          return await onBulkCreateCatalogs(
            (Array.isArray(rows) ? rows : []).map((r) => ({
              supplierId: r.supplierId,
              file: r.file,
            }))
          )
        }}
        onRefreshCatalogs={refreshCatalogs}
      />

      <CatalogConfigModal
        open={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        loading={loading}
        catalogs={catalogs}
        selectedCatalogId={selectedCatalogId}
        setSelectedCatalogId={setSelectedCatalogId}
        selectedCatalog={selectedCatalog}
        showAddConfigForm={showAddConfigForm}
        setShowAddConfigForm={setShowAddConfigForm}
        sheetName={sheetName}
        setSheetName={setSheetName}
        codeColumns={codeColumns}
        setCodeColumns={setCodeColumns}
        descriptionColumns={descriptionColumns}
        setDescriptionColumns={setDescriptionColumns}
        priceColumns={priceColumns}
        setPriceColumns={setPriceColumns}
        brandColumns={brandColumns}
        setBrandColumns={setBrandColumns}
        onCreateSheetConfig={onCreateSheetConfig}
        sheetConfigs={sheetConfigs}
        isEditingAllSheetConfigs={isEditingAllSheetConfigs}
        getSheetConfigRefs={getSheetConfigRefs}
        startEditAllSheetConfigs={startEditAllSheetConfigs}
        cancelEditAllSheetConfigs={cancelEditAllSheetConfigs}
        onBulkSaveSheetConfigs={onBulkSaveSheetConfigs}
        onDeleteSheetConfig={onDeleteSheetConfig}
        parseColumns={parseColumns}
      />

      <EditCatalogSupplierModal
        open={isEditCatalogSupplierModalOpen}
        loading={loading}
        suppliers={suppliers}
        catalog={editingCatalogForSupplier}
        supplierId={editingCatalogSupplierId}
        setSupplierId={setEditingCatalogSupplierId}
        onClose={() => {
          setIsEditCatalogSupplierModalOpen(false)
          setEditingCatalogForSupplier(null)
          setEditingCatalogSupplierId('')
        }}
        onSave={async () => {
          if (!editingCatalogForSupplier) return
          await onUpdateCatalogSupplier(editingCatalogForSupplier.id, editingCatalogSupplierId || null)
          setIsEditCatalogSupplierModalOpen(false)
          setEditingCatalogForSupplier(null)
          setEditingCatalogSupplierId('')
        }}
      />
    </div>
  )
}
