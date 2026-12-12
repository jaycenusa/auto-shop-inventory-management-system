/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import Dashboard from '../pages/dashboard'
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
  autoReorder: true,
}

function renderDashboard({
  parts = [part],
  unavailable = {},
}: {
  parts?: Part[]
  unavailable?: { parts?: boolean; customers?: boolean; reorders?: boolean }
} = {}) {
  render(
    <Dashboard
      parts={parts}
      customers={[]}
      reorders={[]}
      unavailable={unavailable}
      onNav={vi.fn()}
    />,
  )
}

describe('Dashboard unavailable and empty states', () => {
  afterEach(cleanup)

  it('explains the failure in each panel instead of showing dashes', () => {
    renderDashboard({ unavailable: { parts: true, customers: true, reorders: true } })

    expect(screen.queryByText('-')).toBeNull()
    expect(screen.queryByText('BRK-PAD-001')).toBeNull()
    expect(screen.getAllByText(/data unavailable/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/no data/i)).toBeNull()
  })

  it('says there is no data when parts load empty', () => {
    renderDashboard({ parts: [] })

    expect(screen.getAllByText(/no data/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/data unavailable/i)).toBeNull()
  })
})
