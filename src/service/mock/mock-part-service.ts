import { SEED_PARTS } from '../../constant/seed_parts'
import type { Part, PartRequest } from '../../types/part'
import type { PartListFilters } from '../part-service'

/**
 * In-memory stand-in for `PartService`, backed by the demo seed data.
 * Same async shape as the live service; changes last until the page reloads.
 */
export class MockPartService {
  private parts: Part[]
  private nextId: number

  constructor(seed: Part[] = SEED_PARTS) {
    this.parts = seed.map(p => ({ ...p }))
    this.nextId = seed.length + 1
  }

  async list(filters: PartListFilters = {}): Promise<Part[]> {
    const search = filters.search?.toLowerCase().trim()
    return this.parts
      .filter(p => !filters.category || p.category === filters.category)
      .filter(
        p =>
          !search ||
          p.name.toLowerCase().includes(search) ||
          p.sku.toLowerCase().includes(search) ||
          p.brand.toLowerCase().includes(search),
      )
      .map(p => ({ ...p }))
  }

  async get(id: string): Promise<Part> {
    return { ...this.find(id) }
  }

  async create(data: PartRequest): Promise<Part> {
    const part: Part = {
      id: `p${this.nextId++}`,
      sku: data.sku,
      name: data.name,
      category: data.category,
      brand: data.brand ?? '',
      stock: data.stock ?? 0,
      threshold: data.threshold ?? 0,
      reorderQty: data.reorderQty ?? 0,
      unitPrice: data.unitPrice,
      markupPct: data.markupPct,
      labourCost: data.labourCost,
      supplier: data.supplier,
      location: data.location,
      autoReorder: data.autoReorder ?? false,
    }
    this.parts = [...this.parts, part]
    return { ...part }
  }

  async update(id: string, data: PartRequest): Promise<Part> {
    const current = this.find(id)
    const updated: Part = {
      ...current,
      sku: data.sku,
      name: data.name,
      category: data.category,
      brand: data.brand ?? current.brand,
      unitPrice: data.unitPrice,
      markupPct: data.markupPct,
      labourCost: data.labourCost,
      supplier: data.supplier,
      location: data.location,
      stock: data.stock ?? current.stock,
      threshold: data.threshold ?? current.threshold,
      reorderQty: data.reorderQty ?? current.reorderQty,
      autoReorder: data.autoReorder ?? current.autoReorder,
    }
    this.parts = this.parts.map(p => (p.id === id ? updated : p))
    return { ...updated }
  }

  /** Same rule as the live service: take `quantity` off stock, not below 0. */
  async decrementStock(id: string, quantity: number): Promise<Part> {
    const current = this.find(id)
    const amount = Math.max(0, Math.trunc(quantity) || 0)
    const updated: Part = { ...current, stock: Math.max(0, current.stock - amount) }
    this.parts = this.parts.map(p => (p.id === id ? updated : p))
    return { ...updated }
  }

  private find(id: string): Part {
    const part = this.parts.find(p => p.id === id)
    if (!part) throw new Error(`MockPartService: part ${id} not found`)
    return part
  }
}

export const mockPartService = new MockPartService()
