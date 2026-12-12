/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Orders from '../pages/orders'
import type { ServiceOrder } from '../types/service-order'

const pad = {
  partId: 'p1',
  sku: 'BRK-PAD-001',
  partName: 'Brake Pad Set',
  quantity: 2,
  unitServicePrice: 60,
}

function makeOrder(overrides: Partial<ServiceOrder> = {}): ServiceOrder {
  return {
    id: 'ORD-1',
    customerName: 'Marcus Webb',
    customerPhone: '555-0100',
    customerEmail: 'marcus@example.com',
    vin: '1HGBH41JXMN109186',
    brand: 'Honda',
    model: 'Civic',
    year: '2020',
    orderDate: '2026-09-01',
    serviceDate: '2026-09-08',
    serviceNotes: 'Replace pads',
    items: [pad],
    isReserve: false,
    deposit: 0,
    balanceDueDate: '',
    total: 120,
    createdBy: 'owner',
    status: 'pending',
    ...overrides,
  }
}

function renderOrders({
  orders = [makeOrder()],
  onAdvance = vi.fn<(id: string) => void>(),
  onCancel = vi.fn<(id: string) => void>(),
  onNewOrder = vi.fn<() => void>(),
}: {
  orders?: ServiceOrder[]
  onAdvance?: (id: string) => void
  onCancel?: (id: string) => void
  onNewOrder?: () => void
} = {}) {
  render(
    <Orders
      orders={orders}
      onAdvance={onAdvance}
      onCancel={onCancel}
      onNewOrder={onNewOrder}
    />,
  )
  return { onAdvance, onCancel, onNewOrder }
}

describe('Orders page', () => {
  afterEach(cleanup)

  it('shows the empty state when there are no orders', () => {
    renderOrders({ orders: [] })

    expect(screen.getByText(/no orders found/i)).toBeTruthy()
    expect(screen.getByRole('heading', { name: /service orders/i })).toBeTruthy()
  })

  it('filters the list by status', () => {
    renderOrders({
      orders: [
        makeOrder({ id: 'ORD-1', customerName: 'Marcus Webb', status: 'pending' }),
        makeOrder({ id: 'ORD-2', customerName: 'Aisha Khan', status: 'completed' }),
      ],
    })

    expect(screen.getByText('Marcus Webb')).toBeTruthy()
    expect(screen.getByText('Aisha Khan')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /^pending$/i }))

    expect(screen.getByText('Marcus Webb')).toBeTruthy()
    expect(screen.queryByText('Aisha Khan')).toBeNull()
  })

  it('expands an order to show items, vehicle, and customer details', () => {
    renderOrders()

    fireEvent.click(screen.getByRole('button', { name: /marcus webb/i }))

    expect(screen.getByText(/brake pad set/i)).toBeTruthy()
    expect(screen.getByText(/honda civic \(2020\)/i)).toBeTruthy()
    expect(screen.getByText('555-0100')).toBeTruthy()
    expect(screen.getByText('marcus@example.com')).toBeTruthy()
    expect(screen.getByText(/replace pads/i)).toBeTruthy()
  })

  it('advances and cancels from the expanded actions', () => {
    const { onAdvance, onCancel } = renderOrders()

    fireEvent.click(screen.getByRole('button', { name: /marcus webb/i }))
    fireEvent.click(screen.getByRole('button', { name: /^confirm$/i }))
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }))

    expect(onAdvance).toHaveBeenCalledWith('ORD-1')
    expect(onCancel).toHaveBeenCalledWith('ORD-1')
  })

  it('hides workflow actions on completed orders', () => {
    renderOrders({ orders: [makeOrder({ status: 'completed' })] })

    fireEvent.click(screen.getByRole('button', { name: /marcus webb/i }))

    expect(screen.queryByRole('button', { name: /^confirm$/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /^cancel$/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /start service/i })).toBeNull()
  })

  it('opens checkout from New Order', () => {
    const { onNewOrder } = renderOrders({ orders: [] })

    fireEvent.click(screen.getByRole('button', { name: /new order/i }))

    expect(onNewOrder).toHaveBeenCalledTimes(1)
  })

  it('pages the list and keeps the first page when a filter is applied', () => {
    const many = Array.from({ length: 12 }, (_, i) =>
      makeOrder({
        id: `ORD-${i + 1}`,
        customerName: `Customer ${i + 1}`,
        status: i < 11 ? 'pending' : 'completed',
      }),
    )
    renderOrders({ orders: many })

    expect(screen.getByText('ORD-1')).toBeTruthy()
    expect(screen.getByText('ORD-10')).toBeTruthy()
    expect(screen.queryByText('ORD-11')).toBeNull()
    expect(screen.getByText(/showing 1–10 of 12/i)).toBeTruthy()
    expect(screen.getByText(/page 1 of 2/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /^next$/i }))

    expect(screen.queryByText('ORD-1')).toBeNull()
    expect(screen.getByText('ORD-11')).toBeTruthy()
    expect(screen.getByText('ORD-12')).toBeTruthy()
    expect(screen.getByText(/showing 11–12 of 12/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /^pending$/i }))

    expect(screen.getByText('ORD-1')).toBeTruthy()
    expect(screen.getByText('ORD-10')).toBeTruthy()
    expect(screen.queryByText('ORD-11')).toBeNull()
    expect(screen.getByText(/showing 1–10 of 11/i)).toBeTruthy()
  })

  it('changes how many orders appear when the page size changes', () => {
    const many = Array.from({ length: 8 }, (_, i) =>
      makeOrder({ id: `ORD-${i + 1}`, customerName: `Customer ${i + 1}` }),
    )
    renderOrders({ orders: many })

    fireEvent.change(screen.getByLabelText(/orders per page/i), {
      target: { value: '5' },
    })

    expect(screen.getByText('ORD-5')).toBeTruthy()
    expect(screen.queryByText('ORD-6')).toBeNull()
    expect(screen.getByText(/showing 1–5 of 8/i)).toBeTruthy()
  })

  it('shows the deposit when the order is a reserve', () => {
    renderOrders({
      orders: [makeOrder({ isReserve: true, deposit: 40, total: 120, balanceDueDate: '2026-09-15' })],
    })

    expect(screen.getByText('$40.00')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /marcus webb/i }))

    expect(screen.getByText('$80.00')).toBeTruthy()
    expect(screen.getByText('2026-09-15')).toBeTruthy()
  })
})
