import { useState } from 'react'
import SuppliersSection from '../components/SuppliersSection'
import useCatalogsState from '../hooks/useCatalogsState'

export default function SuppliersPage({ error }) {
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  const mergedError = localError || error

  const {
    suppliers,
    newSupplierName,
    setNewSupplierName,
    newSupplierPhone,
    setNewSupplierPhone,
    newSupplierEmail,
    setNewSupplierEmail,
    onCreateSupplier,
    onUpdateSupplier,
    onDeleteSupplier,
  } = useCatalogsState({
    enabled: true,
    setLocalError,
    setLoading,
  })

  return (
    <div style={{ maxWidth: 1400, margin: '28px auto', padding: '0 16px', textAlign: 'left' }}>
      {mergedError ? <p style={{ color: 'crimson', marginTop: 12 }}>{mergedError}</p> : null}

      <SuppliersSection
        suppliers={suppliers}
        loading={loading}
        newSupplierName={newSupplierName}
        setNewSupplierName={setNewSupplierName}
        newSupplierPhone={newSupplierPhone}
        setNewSupplierPhone={setNewSupplierPhone}
        newSupplierEmail={newSupplierEmail}
        setNewSupplierEmail={setNewSupplierEmail}
        onCreateSupplier={onCreateSupplier}
        onUpdateSupplier={onUpdateSupplier}
        onDeleteSupplier={onDeleteSupplier}
      />
    </div>
  )
}
