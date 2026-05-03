import { useState } from 'react'
import SearchSection from '../components/SearchSection'
import useSearchState from '../hooks/useSearchState'
import useCartState from '../hooks/useCartState'

export default function SearchPage({ error }) {
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  const mergedError = localError || error

  const {
    searchQuery,
    setSearchQuery,
    searchMode,
    setSearchMode,
    searchBy,
    setSearchBy,
    searchResults,
    selectedResultIds,
    setSelectedResultIds,
    exporting,
    onSearch,
    onExport,
  } = useSearchState({ setLocalError, setLoading })

  const { addSelectedToCart, refreshCart } = useCartState({ setLocalError, setLoading })

  return (
    <div style={{ maxWidth: 1400, margin: '28px auto', padding: '0 16px', textAlign: 'left' }}>
      {mergedError ? <p style={{ color: 'crimson', marginTop: 12 }}>{mergedError}</p> : null}

      <SearchSection
        searchBy={searchBy}
        setSearchBy={setSearchBy}
        searchMode={searchMode}
        setSearchMode={setSearchMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        loading={loading}
        exporting={exporting}
        onSearch={onSearch}
        onExport={onExport}
        searchResults={searchResults}
        selectedResultIds={selectedResultIds}
        setSelectedResultIds={setSelectedResultIds}
        onAddSelectedToCart={async () => {
          await addSelectedToCart(selectedResultIds, { quantity: 1 })
          setSelectedResultIds([])
          await refreshCart()
        }}
      />
    </div>
  )
}
