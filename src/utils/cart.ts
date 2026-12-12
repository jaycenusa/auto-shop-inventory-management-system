import type { CartItem } from '../types/cart'
import type { Part } from '../types/part'
import { totalServicePrice } from './pricing'

export function toCartItem(part: Part): CartItem {
  return {
    partId: part.id,
    sku: part.sku,
    partName: part.name,
    quantity: 1,
    unitServicePrice: totalServicePrice(part),
    catalogStock: part.stock,
  }
}

export function cartQuantityFor(items: CartItem[], partId: string): number {
  return items.find(item => item.partId === partId)?.quantity ?? 0
}

export function availableStock(catalogStock: number, reservedQty: number): number {
  return Math.max(0, catalogStock - reservedQty)
}

/** Catalog stock minus the quantity already in the cart. */
export function reservedStock(part: Part, items: CartItem[]): number {
  return availableStock(part.stock, cartQuantityFor(items, part.id))
}

export function withReservedStock(parts: Part[], items: CartItem[]): Part[] {
  return parts.map(part => ({ ...part, stock: reservedStock(part, items) }))
}

/** Add `part`, or bump its quantity if it is already in the cart. No-ops at 0 remaining. */
export function addCartItem(items: CartItem[], part: Part): CartItem[] {
  const existing = items.find(item => item.partId === part.id)
  const catalogStock = existing?.catalogStock ?? part.stock
  const reserved = existing?.quantity ?? 0
  if (availableStock(catalogStock, reserved) <= 0) return items
  if (existing) {
    return items.map(item =>
      item.partId === part.id ? { ...item, quantity: item.quantity + 1 } : item,
    )
  }
  return [...items, toCartItem(part)]
}

export function removeCartItem(items: CartItem[], partId: string): CartItem[] {
  return items.filter(item => item.partId !== partId)
}

export function updateCartQty(
  items: CartItem[],
  partId: string,
  qty: number,
): CartItem[] {
  return items.map(item => {
    if (item.partId !== partId) return item
    const max = item.catalogStock
    const quantity = Math.min(max, Math.max(1, Math.trunc(qty) || 1))
    return { ...item, quantity }
  })
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitServicePrice, 0)
}

/** Sum of quantities, used for the header badge. */
export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}
