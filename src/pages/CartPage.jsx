import { useEffect, useState } from 'react'
import CartSection from '../components/CartSection'
import useCartState from '../hooks/useCartState'

export default function CartPage({ error }) {
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  const mergedError = localError || error

  const {
    cartItems,
    cartLoading,
    cartLoaded,
    cartSearched,
    onCartSearchedChange,
    refreshCart,
    exportCartWithFilters,
    updateCartItemQuantity,
    deleteCartItemSafe,
    markOrdered,
  } = useCartState({ setLocalError, setLoading })

  useEffect(() => {
    refreshCart().catch((e) => setLocalError(e.message))
  }, [])

  return (
    <div style={{ maxWidth: 1400, margin: '28px auto', padding: '0 16px', textAlign: 'left' }}>
      {mergedError ? <p style={{ color: 'crimson', marginTop: 12 }}>{mergedError}</p> : null}

      <CartSection
        cartItems={cartItems}
        loading={loading || cartLoading}
        loaded={cartLoaded}
        searched={cartSearched}
        onSearchedChange={onCartSearchedChange}
        onRefresh={refreshCart}
        onUpdateQuantity={updateCartItemQuantity}
        onDelete={deleteCartItemSafe}
        onExport={exportCartWithFilters}
        onMarkOrdered={markOrdered}
      />
    </div>
  )
}
