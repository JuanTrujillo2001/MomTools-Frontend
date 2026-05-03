import { useState } from 'react'
import { exportSearchToExcel, searchCode } from '../api/catalogs'

export default function useSearchState({ setLocalError, setLoading }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMode, setSearchMode] = useState('exact')
  const [searchBy, setSearchBy] = useState('code')
  const [searchResults, setSearchResults] = useState([])
  const [selectedResultIds, setSelectedResultIds] = useState([])
  const [exporting, setExporting] = useState(false)

  async function onSearch(e) {
    e.preventDefault()
    setLocalError('')
    setLoading(true)
    try {
      const payload = await searchCode({ q: searchQuery, mode: searchMode, searchBy, limit: 200 })
      setSearchResults(payload.results || [])
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function onExport() {
    setExporting(true)
    setLocalError('')
    try {
      await exportSearchToExcel({ q: searchQuery, mode: searchMode, searchBy, limit: 1000 })
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLoading(false)
      setExporting(false)
    }
  }

  function clearSelection() {
    setSelectedResultIds([])
  }

  return {
    searchQuery,
    setSearchQuery,
    searchMode,
    setSearchMode,
    searchBy,
    setSearchBy,
    searchResults,
    setSearchResults,
    selectedResultIds,
    setSelectedResultIds,
    clearSelection,
    exporting,
    onSearch,
    onExport,
  }
}
