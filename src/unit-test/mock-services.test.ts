import { describe, expect, it } from 'vitest'
import { SEED_PARTS } from '../constant/seed_parts'
import { SEED_CUSTOMERS } from '../constant/seed_customers'
import { SEED_REORDERS } from '../constant/seed_reorders'
import { MockPartService } from '../service/mock/mock-part-service'
import { MockCustomerService } from '../service/mock/mock-customer-service'
import { MockReorderService } from '../service/mock/mock-reorder-service'
import { PartService, partService } from '../service/part-service'
import { customerService } from '../service/customer-service'
import { reorderService } from '../service/reorder-service'
import { MockAlertService } from '../service/mock/mock-alert-service'
import { AlertService, alertService } from '../service/alert-service'
import { SEED_ORDERS } from '../constant/seed_orders'
import { ORDER_STATUSES } from '../types/service-order'
import { CAR_BRANDS } from '../constant/vehicles'
import type { PartRequest } from '../types/part'

const partRequest: PartRequest = {
  sku: 'TST-001',
  name: 'Test Part',
  category: 'Engine',
  unitPrice: 10,
  markupPct: 20,
  labourCost: 5,
  supplier: 'Acme',
  location: 'Z1',
}

describe('service selection', () => {
  it('uses the demo services by default (site root)', () => {
    expect(partService).toBeInstanceOf(MockPartService)
    expect(partService).not.toBeInstanceOf(PartService)
    expect(customerService).toBeInstanceOf(MockCustomerService)
    expect(reorderService).toBeInstanceOf(MockReorderService)
    expect(alertService).toBeInstanceOf(MockAlertService)
    expect(alertService).not.toBeInstanceOf(AlertService)
  })
})

describe('MockPartService', () => {
  it('lists the seed parts', async () => {
    const parts = await new MockPartService().list()
    expect(parts).toHaveLength(SEED_PARTS.length)
    expect(parts[0].sku).toBe('ENG-OIL-001')
  })

  it('filters by category and search', async () => {
    const service = new MockPartService()
    const brakes = await service.list({ category: 'Brakes' })
    expect(brakes.every(p => p.category === 'Brakes')).toBe(true)
    expect(await service.list({ search: 'timing' })).toHaveLength(1)
    expect(await service.list({ search: 'eng-oil' })).toHaveLength(1)
  })

  it('creates and updates parts without touching the seed', async () => {
    const service = new MockPartService()
    const created = await service.create(partRequest)
    expect(created).toMatchObject({ sku: 'TST-001', stock: 0, autoReorder: false })
    expect(await service.list()).toHaveLength(SEED_PARTS.length + 1)

    const updated = await service.update('p1', { ...partRequest, stock: 99 })
    expect(updated).toMatchObject({ id: 'p1', name: 'Test Part', stock: 99, threshold: 20 })
    expect(SEED_PARTS[0].name).toBe('Oil Filter')
  })

  it('returns copies so callers cannot mutate the store', async () => {
    const service = new MockPartService()
    const [first] = await service.list()
    first.stock = -1
    expect((await service.get('p1')).stock).toBe(45)
  })

  it('rejects unknown ids', async () => {
    await expect(new MockPartService().get('nope')).rejects.toThrow('not found')
  })
})

describe('MockCustomerService', () => {
  it('lists, filters and searches customers', async () => {
    const service = new MockCustomerService()
    expect(await service.list()).toHaveLength(SEED_CUSTOMERS.length)
    expect(await service.list({ status: 'inactive' })).toHaveLength(1)
    expect(await service.list({ q: 'webb' })).toHaveLength(1)
  })

  it('computes stats from the data', async () => {
    const stats = await new MockCustomerService().getStats()
    expect(stats.totalCustomers).toBe(SEED_CUSTOMERS.length)
    expect(stats.activeCustomers).toBe(7)
    expect(stats.totalRevenue).toBe(SEED_CUSTOMERS.reduce((s, c) => s + c.totalSpent, 0))
  })

  it('creates and updates customers', async () => {
    const service = new MockCustomerService()
    const created = await service.create({
      name: 'New Co', email: 'a@b.test', phone: '1', company: 'New Co',
      totalSpent: 0, status: 'active',
    })
    expect(created).toMatchObject({ totalOrders: 0, lastOrder: '' })
    const updated = await service.update('c1', { ...created, name: 'Renamed' })
    expect(updated).toMatchObject({ id: 'c1', name: 'Renamed', totalOrders: 0 })
  })
})

describe('MockReorderService', () => {
  it('lists and filters reorders', async () => {
    const service = new MockReorderService()
    expect(await service.list()).toHaveLength(SEED_REORDERS.length)
    const pending = await service.list({ status: 'pending' })
    expect(pending.every(r => r.status === 'pending')).toBe(true)
  })

  it('fills new reorders from the part and puts them first', async () => {
    const parts = new MockPartService()
    const service = new MockReorderService(SEED_REORDERS, id => parts.get(id))
    const created = await service.create({ partId: 'p4', type: 'manual' })
    expect(created).toMatchObject({
      partSku: 'ENG-TIM-004', partName: 'Timing Belt', quantity: 25,
      supplier: 'Gates', unitCost: 65, status: 'pending',
    })
    expect((await service.list())[0].id).toBe(created.id)
  })

  it('stamps deliveredAt when marked delivered', async () => {
    const service = new MockReorderService()
    const ordered = await service.updateStatus('r1', { status: 'ordered' })
    expect(ordered.deliveredAt).toBeUndefined()
    const delivered = await service.updateStatus('r1', { status: 'delivered' })
    expect(delivered.deliveredAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('MockPartService brand and stock', () => {
  it('gives every seed part a known vehicle brand', () => {
    const brands: readonly string[] = CAR_BRANDS
    expect(SEED_PARTS.every(p => brands.includes(p.brand))).toBe(true)
  })

  it('searches by brand', async () => {
    const hondas = await new MockPartService().list({ search: 'honda' })
    expect(hondas.length).toBeGreaterThan(0)
    expect(hondas.every(p => p.brand === 'Honda')).toBe(true)
  })

  it('decrements stock and stops at zero', async () => {
    const service = new MockPartService()
    expect((await service.decrementStock('p1', 5)).stock).toBe(40)
    expect((await service.get('p1')).stock).toBe(40)
    expect((await service.decrementStock('p1', 999)).stock).toBe(0)
    expect((await service.decrementStock('p2', -3)).stock).toBe(12)
  })
})

describe('MockAlertService', () => {
  it('lists every part that is not ok, with its status', async () => {
    const parts = new MockPartService()
    const alerts = await new MockAlertService(() => parts.list()).list()
    expect(alerts.map(a => a.sku)).toContain('BRK-ROT-006')
    expect(alerts.find(a => a.sku === 'BRK-ROT-006')?.status).toBe('out')
    expect(alerts.find(a => a.sku === 'ENG-AIR-002')?.status).toBe('low')
    expect(alerts.map(a => a.sku)).not.toContain('ENG-OIL-001')
  })

  it('reflects stock changes on the next call', async () => {
    const parts = new MockPartService()
    const service = new MockAlertService(() => parts.list())
    expect((await service.list()).map(a => a.sku)).not.toContain('ENG-OIL-001')
    await parts.decrementStock('p1', 45)
    expect((await service.list()).find(a => a.sku === 'ENG-OIL-001')?.status).toBe('out')
  })
})

describe('SEED_ORDERS', () => {
  it('covers every order status', () => {
    expect(new Set(SEED_ORDERS.map(o => o.status))).toEqual(new Set(ORDER_STATUSES))
  })

  it('totals match their lines and ids are unique', () => {
    for (const o of SEED_ORDERS) {
      const sum = o.items.reduce((s, i) => s + i.unitServicePrice * i.quantity, 0)
      expect(o.total).toBeCloseTo(sum, 2)
      expect(o.items.length).toBeGreaterThan(0)
    }
    expect(new Set(SEED_ORDERS.map(o => o.id)).size).toBe(SEED_ORDERS.length)
  })
})
