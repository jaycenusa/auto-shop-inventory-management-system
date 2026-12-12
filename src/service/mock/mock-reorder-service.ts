import { SEED_REORDERS } from '../../constant/seed_reorders'
import type { Part } from '../../types/part'
import type {
  ReorderEntry,
  ReorderRequest,
  ReorderStatusUpdateRequest,
} from '../../types/reorder-entry'
import type { ReorderListFilters } from '../reorder-service'
import { mockPartService } from './mock-part-service'

type PartLookup = (id: string) => Promise<Part>

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * In-memory stand-in for `ReorderService`, backed by the demo seed data.
 * New reorders take SKU, name, supplier and cost from the mock parts list,
 * as the backend would. Changes last until the page reloads.
 */
export class MockReorderService {
  private reorders: ReorderEntry[]
  private nextId: number
  private readonly getPart: PartLookup

  constructor(
    seed: ReorderEntry[] = SEED_REORDERS,
    getPart: PartLookup = id => mockPartService.get(id),
  ) {
    this.reorders = seed.map(r => ({ ...r }))
    this.nextId = seed.length + 1
    this.getPart = getPart
  }

  async list(filters: ReorderListFilters = {}): Promise<ReorderEntry[]> {
    return this.reorders
      .filter(r => !filters.status || r.status === filters.status)
      .map(r => ({ ...r }))
  }

  async get(id: string): Promise<ReorderEntry> {
    return { ...this.find(id) }
  }

  async create(data: ReorderRequest): Promise<ReorderEntry> {
    const part = await this.getPart(data.partId)
    const entry: ReorderEntry = {
      id: `r${this.nextId++}`,
      partId: part.id,
      partSku: part.sku,
      partName: part.name,
      quantity: data.quantity ?? part.reorderQty,
      supplier: data.supplier ?? part.supplier,
      unitCost: data.unitCost ?? part.unitPrice,
      status: 'pending',
      type: data.type,
      createdAt: today(),
    }
    this.reorders = [entry, ...this.reorders]
    return { ...entry }
  }

  async updateStatus(
    id: string,
    data: ReorderStatusUpdateRequest,
  ): Promise<ReorderEntry> {
    const current = this.find(id)
    const updated: ReorderEntry = {
      ...current,
      status: data.status,
      deliveredAt: data.status === 'delivered' ? today() : current.deliveredAt,
    }
    this.reorders = this.reorders.map(r => (r.id === id ? updated : r))
    return { ...updated }
  }

  private find(id: string): ReorderEntry {
    const entry = this.reorders.find(r => r.id === id)
    if (!entry) throw new Error(`MockReorderService: reorder ${id} not found`)
    return entry
  }
}

export const mockReorderService = new MockReorderService()
