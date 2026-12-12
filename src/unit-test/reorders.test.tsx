/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import Reorders from '../components/reorders'
import type { Part } from '../types/part'
import type { ReorderEntry } from '../types/reorder-entry'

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
  autoReorder: true,
}

const reorder: ReorderEntry = {
  id: 'r1',
  partId: 'p1',
  partSku: 'BRK-PAD-001',
  partName: 'Brake Pad Set',
  quantity: 20,
  supplier: 'Bosch',
  unitCost: 45.5,
  status: 'pending',
  type: 'manual',
  createdAt: '2026-07-01',
}

function renderReorders({
  parts = [part],
  reorders = [reorder],
  unavailable = {},
}: {
  parts?: Part[]
  reorders?: ReorderEntry[]
  unavailable?: { parts?: boolean; reorders?: boolean }
} = {}) {
  render(
    <Reorders
      parts={parts}
      reorders={reorders}
      unavailable={unavailable}
      createReorder={vi.fn()}
      updateReorderStatus={vi.fn()}
    />,
  )
}

describe('Reorders unavailable and empty states', () => {
  afterEach(cleanup)

  it('explains the failure instead of listing orders or showing a dash', () => {
    renderReorders({ unavailable: { reorders: true, parts: true } })

    expect(screen.queryByText('-')).toBeNull()
    expect(screen.getAllByText(/data unavailable/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/no orders/i)).toBeNull()
  })

  it('says no orders were found when the list loads empty', () => {
    renderReorders({ reorders: [] })

    expect(screen.getByText(/no orders/i)).toBeTruthy()
    expect(screen.queryByText(/data unavailable/i)).toBeNull()
  })

  it('says there is no data when no auto-reorder rules exist', () => {
    renderReorders({ parts: [{ ...part, autoReorder: false }] })

    expect(screen.getByText(/no data/i)).toBeTruthy()
  })
})
