import { useCallback, useState } from 'react'
import { addCartItems, deleteCartItem, exportCartToExcel, listCartItems, updateCartItem } from '../api/cartItems'

export default function useCartState({ setLocalError, setLoading }) {
  const [cartItems, setCartItems] = useState([])
  const [cartLoading, setCartLoading] = useState(false)
  const [cartLoaded, setCartLoaded] = useState(false)
  const [cartSearched, setCartSearched] = useState(false)

  const onCartSearchedChange = useCallback((next) => {
    setCartSearched(next)
  }, [])

  async function refreshCart() {
    setCartLoading(true)
    try {
      const items = await listCartItems()
      setCartItems(items)
      setCartLoaded(true)
    } finally {
      setCartLoading(false)
    }
  }

  const exportCartWithFilters = useCallback(
    async ({ supplierId, status } = {}) => {
      setLocalError('')
      setLoading(true)
      try {
        await exportCartToExcel({ supplierId, status })
      } catch (e) {
        setLocalError(e.message)
      } finally {
        setLoading(false)
      }
    },
    [setLoading, setLocalError]
  )

  async function addSelectedToCart(selectedResultIds, { quantity = 1 } = {}) {
    setLocalError('')
    setLoading(true)
    try {
      const ids = (selectedResultIds || []).map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0)
      if (ids.length === 0) return
      await addCartItems({ catalogItemIds: ids, quantity })
      await refreshCart()
    } catch (e) {
      setLocalError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function updateCartItemQuantity(cartItemId, quantity) {
    setLocalError('')
    setLoading(true)
    try {
      await updateCartItem(cartItemId, { quantity })
      await refreshCart()
    } catch (e) {
      setLocalError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function deleteCartItemSafe(ci) {
    const ok = window.confirm('¿Eliminar este item de la lista de compras?')
    if (!ok) return
    setLocalError('')
    setLoading(true)
    try {
      await deleteCartItem(ci.id)
      await refreshCart()
    } catch (e) {
      setLocalError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function markOrdered(ci) {
    setLocalError('')
    setLoading(true)
    try {
      await updateCartItem(ci.id, { status: 1 })
      await refreshCart()
    } catch (e) {
      setLocalError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return {
    cartItems,
    cartLoading,
    cartLoaded,
    cartSearched,
    setCartSearched,
    onCartSearchedChange,
    refreshCart,
    exportCartWithFilters,
    addSelectedToCart,
    updateCartItemQuantity,
    deleteCartItemSafe,
    markOrdered,
  }
}
