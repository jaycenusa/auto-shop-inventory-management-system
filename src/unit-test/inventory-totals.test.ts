import { describe, expect, it } from 'vitest'
import type { Part } from '../types/part'
import { inventoryTotals } from '../utils/inventory-totals'

function part(overrides: Partial<Part> = {}): Part {
  return {
    id: 'p1',
    sku: 'BRK-PAD-001',
    name: 'Brake Pad Set',
    category: 'Brakes',
    brand: 'Honda',
    stock: 12,
    threshold: 5,
    reorderQty: 20,
    unitPrice: 45.5,
    markupPct: 25,
    labourCost: 30,
    supplier: 'Bosch',
    location: 'A1',
    autoReorder: false,
    ...overrides,
  }
}

describe('inventoryTotals', () => {
  it('counts parts, on-hand units, and stock alerts', () => {
    const totals = inventoryTotals([
      part({ id: 'p1', stock: 12, threshold: 5 }),
      part({ id: 'p2', stock: 2, threshold: 5 }),
      part({ id: 'p3', stock: 0, threshold: 4 }),
    ])

    expect(totals).toEqual({ partCount: 3, unitCount: 14, alertCount: 2 })
  })

  it('returns zeros when the catalog is empty', () => {
    expect(inventoryTotals([])).toEqual({ partCount: 0, unitCount: 0, alertCount: 0 })
  })
})
