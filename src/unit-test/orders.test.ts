import { describe, expect, it } from 'vitest'
import type { ServiceOrder } from '../types/service-order'
import {
  advanceOrders,
  advanceOrderStatus,
  canAdvanceOrder,
  canCancelOrder,
  cancelOrder,
  cancelOrders,
  countActiveOrders,
  countPendingOrders,
  filterOrders,
  nextOrderStatus,
  prependOrder,
} from '../utils/orders'

const item = {
  partId: 'p1',
  sku: 'BRK-PAD-001',
  partName: 'Brake Pad Set',
  quantity: 1,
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
    serviceNotes: '',
    items: [item],
    isReserve: false,
    deposit: 0,
    balanceDueDate: '',
    total: 60,
    createdBy: 'owner',
    status: 'pending',
    ...overrides,
  }
}

describe('order status helpers', () => {
  it('advances pending → confirmed → in-service → completed and then stops', () => {
    expect(nextOrderStatus('pending')).toBe('confirmed')
    expect(nextOrderStatus('completed')).toBeNull()
    expect(canAdvanceOrder('cancelled')).toBe(false)

    const completed = advanceOrderStatus(
      advanceOrderStatus(advanceOrderStatus(makeOrder())),
    )
    expect(completed.status).toBe('completed')
    expect(advanceOrderStatus(completed).status).toBe('completed')
  })

  it('cancels active orders and leaves completed orders unchanged', () => {
    expect(canCancelOrder('pending')).toBe(true)
    expect(canCancelOrder('completed')).toBe(false)
    expect(cancelOrder(makeOrder()).status).toBe('cancelled')
    expect(cancelOrder(makeOrder({ status: 'completed' })).status).toBe('completed')
  })

  it('filters, counts, and updates a list by id', () => {
    const orders = [
      makeOrder({ id: 'ORD-1', status: 'pending' }),
      makeOrder({ id: 'ORD-2', status: 'confirmed' }),
      makeOrder({ id: 'ORD-3', status: 'completed' }),
    ]

    expect(filterOrders(orders, 'pending')).toHaveLength(1)
    expect(filterOrders(orders, 'all')).toHaveLength(3)
    expect(countPendingOrders(orders)).toBe(1)
    expect(countActiveOrders(orders)).toBe(2)

    expect(advanceOrders(orders, 'ORD-1')[0]?.status).toBe('confirmed')
    expect(cancelOrders(orders, 'ORD-2')[1]?.status).toBe('cancelled')
    expect(prependOrder(orders, makeOrder({ id: 'ORD-0' }))[0]?.id).toBe('ORD-0')
  })
})
