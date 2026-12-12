/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Inventory from '../pages/inventory'
import { CartProvider } from '../hooks/cart-context'
import type { Part } from '../types/part'

const part: Part = {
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
}

function renderInventory({ parts = [part], unavailable = false, initialSearch = '' } = {}) {
  render(
    <CartProvider>
      <Inventory
        parts={parts}
        unavailable={unavailable}
        createPart={vi.fn()}
        updatePart={vi.fn()}
        onQuickReorder={vi.fn()}
        initialSearch={initialSearch}
      />
    </CartProvider>,
  )
}

describe('Inventory unavailable and empty states', () => {
  afterEach(cleanup)

  it('explains the failure instead of listing parts or showing a dash', () => {
    renderInventory({ unavailable: true })

    expect(screen.queryByText('BRK-PAD-001')).toBeNull()
    expect(screen.queryByText('-')).toBeNull()
    expect(screen.getByText(/data unavailable/i)).toBeTruthy()
    expect(screen.getByText(/could not load this from the server/i)).toBeTruthy()
    expect(screen.queryByText(/no parts found/i)).toBeNull()
    expect(screen.queryByText(/total parts/i)).toBeNull()
    expect(screen.queryByText(/total stock/i)).toBeNull()
  })

  it('says no parts were found when inventory loads empty', () => {
    renderInventory({ parts: [] })

    expect(screen.getByText(/no parts found/i)).toBeTruthy()
    expect(screen.queryByText(/data unavailable/i)).toBeNull()
  })

  it('shows total parts, on-hand units, and stock alerts', () => {
    renderInventory({
      parts: [part, { ...part, id: 'p2', sku: 'ENG-OIL-001', stock: 3, threshold: 5 }],
    })

    expect(screen.getByText(/total parts/i)).toBeTruthy()
    expect(screen.getByText(/total stock/i)).toBeTruthy()
    expect(screen.getByText(/stock alerts/i)).toBeTruthy()
    expect(screen.getByText('2')).toBeTruthy()
    expect(screen.getByText('15')).toBeTruthy()
    expect(screen.getByText('1')).toBeTruthy()
  })

  it('shows the vehicle brand for each part', () => {
    renderInventory()

    expect(screen.getByText(/vehicle brand/i)).toBeTruthy()
    expect(screen.getByText('Honda')).toBeTruthy()
  })

  it('shows a dash when a part has no vehicle brand', () => {
    renderInventory({ parts: [{ ...part, brand: '' }] })

    expect(screen.getByText('—')).toBeTruthy()
  })

  it('filters the catalog when opened with an initial search', () => {
    renderInventory({
      parts: [part, { ...part, id: 'p2', sku: 'ENG-OIL-001', name: 'Oil Filter' }],
      initialSearch: 'ENG-OIL-001',
    })

    expect(screen.getByDisplayValue('ENG-OIL-001')).toBeTruthy()
    expect(screen.getByText('Oil Filter')).toBeTruthy()
    expect(screen.queryByText('Brake Pad Set')).toBeNull()
  })

  it('lowers displayed stock when a part is added to the cart', () => {
    renderInventory()

    expect(screen.getAllByText('12')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: /add to cart/i }))
    expect(screen.getAllByText('11')).toHaveLength(2)
    expect(screen.queryByText('12')).toBeNull()
  })
})
