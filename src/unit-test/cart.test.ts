import { describe, expect, it } from 'vitest'
import type { Part } from '../types/part'
import {
  addCartItem,
  availableStock,
  cartCount,
  cartSubtotal,
  removeCartItem,
  reservedStock,
  toCartItem,
  updateCartQty,
  withReservedStock,
} from '../utils/cart'

const pad: Part = {
  id: 'p1',
  sku: 'BRK-PAD-001',
  name: 'Brake Pad Set',
    category: 'Brakes',
    brand: 'Honda',
    stock: 12,
  threshold: 5,
  reorderQty: 20,
  unitPrice: 40,
  markupPct: 25,
  labourCost: 10,
  supplier: 'Bosch',
  location: 'A1',
  autoReorder: false,
}

const oil: Part = {
  ...pad,
  id: 'p2',
  sku: 'ENG-OIL-001',
  name: 'Oil Filter',
  unitPrice: 10,
  markupPct: 0,
  labourCost: 5,
}

describe('cart helpers', () => {
  it('prices a line at the all-inclusive service total', () => {
    // 40 * 1.25 + 10 = 60
    expect(toCartItem(pad)).toMatchObject({
      partId: 'p1',
      sku: 'BRK-PAD-001',
      quantity: 1,
      unitServicePrice: 60,
    })
  })

  it('adds a new line or bumps quantity when the part is already in the cart', () => {
    const once = addCartItem([], pad)
    const twice = addCartItem(once, pad)
    const both = addCartItem(twice, oil)

    expect(twice).toEqual([{ ...once[0], quantity: 2 }])
    expect(both).toHaveLength(2)
    expect(cartCount(both)).toBe(3)
    expect(cartSubtotal(both)).toBe(135)
  })

  it('keeps quantity at least 1 and drops a line on remove', () => {
    const items = addCartItem(addCartItem([], pad), oil)
    const decremented = updateCartQty(items, 'p1', 0)
    expect(decremented[0]?.quantity).toBe(1)

    const remaining = removeCartItem(decremented, 'p1')
    expect(remaining.map(item => item.partId)).toEqual(['p2'])
  })

  it('reserves stock locally and will not add more than catalog stock', () => {
    const once = addCartItem([], pad)
    expect(reservedStock(pad, once)).toBe(11)
    expect(withReservedStock([pad], once)[0]?.stock).toBe(11)

    const full = updateCartQty(once, 'p1', 12)
    expect(full[0]?.quantity).toBe(12)
    expect(addCartItem(full, pad)).toEqual(full)
    expect(updateCartQty(full, 'p1', 99)[0]?.quantity).toBe(12)
    expect(availableStock(12, 12)).toBe(0)
  })
})
