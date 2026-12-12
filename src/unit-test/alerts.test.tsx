/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import Alerts from '../components/alerts'
import type { StockAlert } from '../types/alert'
import type { Part } from '../types/part'

const lowAlert: StockAlert = {
  sku: 'ENG-AIR-002',
  name: 'Air Filter',
  stock: 12,
  threshold: 15,
  status: 'low',
}

const criticalAlert: StockAlert = {
  sku: 'ENG-TIM-004',
  name: 'Timing Belt',
  stock: 3,
  threshold: 10,
  status: 'critical',
}

const outAlert: StockAlert = {
  sku: 'BRK-ROT-006',
  name: 'Brake Rotor (Front)',
  stock: 0,
  threshold: 8,
  status: 'out',
}

const matchingPart: Part = {
  id: 'p2',
  sku: 'ENG-AIR-002',
  name: 'Air Filter',
  category: 'Engine',
  brand: 'Honda',
  stock: 12,
  threshold: 15,
  reorderQty: 60,
  unitPrice: 14.5,
  markupPct: 40,
  labourCost: 15,
  supplier: 'K&N',
  location: 'A1-02',
  autoReorder: true,
}

function renderAlerts(
  props: Partial<ComponentProps<typeof Alerts>> & Pick<ComponentProps<typeof Alerts>, 'alerts'> = {
    alerts: [lowAlert],
  },
) {
  return render(
    <Alerts
      onReorder={vi.fn()}
      onOpenInventory={vi.fn()}
      {...props}
    />,
  )
}

describe('Alerts unavailable and empty states', () => {
  afterEach(cleanup)

  it('explains the failure instead of listing alerts or showing a dash', () => {
    renderAlerts({ alerts: [lowAlert], unavailable: true })

    expect(screen.queryByText('Air Filter')).toBeNull()
    expect(screen.queryByText('-')).toBeNull()
    expect(screen.getByText(/data unavailable/i)).toBeTruthy()
    expect(screen.queryByText(/all stock levels healthy/i)).toBeNull()
  })

  it('says stock is healthy when the backend returns no alerts', () => {
    renderAlerts({ alerts: [] })

    expect(screen.getByText(/all stock levels healthy/i)).toBeTruthy()
    expect(screen.queryByText(/data unavailable/i)).toBeNull()
  })

  it('groups backend alerts by status and shows stock against threshold', () => {
    renderAlerts({ alerts: [lowAlert, criticalAlert, outAlert] })

    expect(screen.getByText(/3 active alerts/i)).toBeTruthy()
    expect(screen.getByText(/out of stock/i)).toBeTruthy()
    expect(screen.getByText(/critical — below 50% threshold/i)).toBeTruthy()
    expect(screen.getByText(/low stock — below threshold/i)).toBeTruthy()
    expect(screen.getByText('Air Filter')).toBeTruthy()
    expect(screen.getByText('ENG-AIR-002')).toBeTruthy()
    expect(screen.getByText('Timing Belt')).toBeTruthy()
    expect(screen.getByText('ENG-TIM-004')).toBeTruthy()
    expect(screen.getByText('Brake Rotor (Front)')).toBeTruthy()
    expect(screen.getByText('BRK-ROT-006')).toBeTruthy()
    expect(screen.getByText('12')).toBeTruthy()
    expect(
      screen.getByText((_, node) => {
        const text = node?.textContent ?? ''
        return node?.tagName === 'SPAN' && text.includes('Stock: 12') && text.includes('/ 15')
      }),
    ).toBeTruthy()
  })

  it('shows category, location, cost, and auto badge from the matching catalog part', () => {
    renderAlerts({ alerts: [lowAlert], parts: [matchingPart] })

    expect(screen.getByText(/ENG-AIR-002 · Engine · A1-02/)).toBeTruthy()
    expect(screen.getByText(/\$14\.50/)).toBeTruthy()
    expect(screen.getByText(/auto/i)).toBeTruthy()
  })

  it('hides reorder when no catalog part matches the alert sku or name', () => {
    renderAlerts({ alerts: [lowAlert], parts: [] })

    expect(screen.queryByRole('button', { name: /reorder/i })).toBeNull()
  })

  it('reorders the matching catalog part by sku', () => {
    const onReorder = vi.fn()
    renderAlerts({ alerts: [lowAlert], parts: [matchingPart], onReorder })

    fireEvent.click(screen.getByRole('button', { name: /reorder/i }))
    expect(onReorder).toHaveBeenCalledWith(lowAlert)
  })

  it('opens inventory for the alert when the name, sku, or stock is clicked', () => {
    const onOpenInventory = vi.fn()
    renderAlerts({ alerts: [lowAlert], onOpenInventory })

    fireEvent.click(screen.getByText('Air Filter'))
    expect(onOpenInventory).toHaveBeenCalledWith('ENG-AIR-002')

    fireEvent.click(screen.getByText('ENG-AIR-002'))
    expect(onOpenInventory).toHaveBeenCalledTimes(2)
    expect(onOpenInventory).toHaveBeenLastCalledWith('ENG-AIR-002')

    fireEvent.click(screen.getByText('12'))
    expect(onOpenInventory).toHaveBeenCalledTimes(3)
    expect(onOpenInventory).toHaveBeenLastCalledWith('ENG-AIR-002')
  })
})
