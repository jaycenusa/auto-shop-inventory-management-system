import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CartItem } from '../types/cart'
import type { Part } from '../types/part'
import {
  addCartItem,
  cartCount,
  cartSubtotal,
  removeCartItem,
  updateCartQty,
} from '../utils/cart'

export type CartContextValue = {
  items: CartItem[]
  total: number
  count: number
  addItem: (part: Part) => boolean
  removeItem: (partId: string) => void
  updateQty: (partId: string, qty: number) => void
  clear: () => void
}

const CartCtx = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const addItem = useCallback((part: Part) => {
    let didAdd = false
    setItems(current => {
      const next = addCartItem(current, part)
      didAdd = cartCount(next) > cartCount(current)
      return next
    })
    return didAdd
  }, [])

  const removeItem = useCallback((partId: string) => {
    setItems(current => removeCartItem(current, partId))
  }, [])

  const updateQty = useCallback((partId: string, qty: number) => {
    setItems(current => updateCartQty(current, partId, qty))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      total: cartSubtotal(items),
      count: cartCount(items),
      addItem,
      removeItem,
      updateQty,
      clear,
    }),
    [items, addItem, removeItem, updateQty, clear],
  )

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartCtx)
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return ctx
}
