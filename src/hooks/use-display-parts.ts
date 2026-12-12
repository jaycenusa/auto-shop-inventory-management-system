import { useMemo } from 'react'
import type { Part } from '../types/part'
import { withReservedStock } from '../utils/cart'
import { useCart } from './cart-context'

/** Parts with stock reduced by the current cart (local reservation only). */
export function useDisplayParts(parts: Part[]): Part[] {
  const { items } = useCart()
  return useMemo(() => withReservedStock(parts, items), [parts, items])
}
