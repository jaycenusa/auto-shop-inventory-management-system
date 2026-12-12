import {
  mapPartResponse,
  toPartRequest,
  type Part,
  type PartRequest,
  type PartResponse,
} from '../types/part'
import { apiFetch } from './http'
import { isMockDataSource } from '../utils/resolve-data-source'
import { mockPartService } from './mock/mock-part-service'

export type PartListFilters = {
  category?: string
  search?: string
}

export class PartService {
  async list(filters: PartListFilters = {}): Promise<Part[]> {
    const params = new URLSearchParams()
    if (filters.category) params.set('category', filters.category)
    if (filters.search) params.set('search', filters.search)
    const query = params.toString()
    const path = query ? `/api/parts?${query}` : '/api/parts'
    const data = await apiFetch<PartResponse[]>(path, {
      serviceName: 'PartService',
    })
    return data.map(mapPartResponse)
  }

  async get(id: string): Promise<Part> {
    const data = await apiFetch<PartResponse>(
      `/api/parts/${encodeURIComponent(id)}`,
      { serviceName: 'PartService' },
    )
    return mapPartResponse(data)
  }

  async create(data: PartRequest): Promise<Part> {
    const response = await apiFetch<PartResponse>('/api/parts', {
      method: 'POST',
      body: JSON.stringify(data),
      serviceName: 'PartService',
    })
    return mapPartResponse(response)
  }

  async update(id: string, data: PartRequest): Promise<Part> {
    const response = await apiFetch<PartResponse>(
      `/api/parts/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
        serviceName: 'PartService',
      },
    )
    return mapPartResponse(response)
  }

  /** Read current stock, then persist `stock - quantity` (not below 0). */
  async decrementStock(id: string, quantity: number): Promise<Part> {
    const part = await this.get(id)
    const amount = Math.max(0, Math.trunc(quantity) || 0)
    const stock = Math.max(0, part.stock - amount)
    return this.update(id, toPartRequest({ ...part, stock }))
  }
}

/** What the hooks use; met by both the live and the mock service. */
export type PartsApi = Pick<PartService, 'list' | 'get' | 'create' | 'update' | 'decrementStock'>

/** Demo seed data by default; live backend on `/v2/` (see resolveDataSource). */
export const partService: PartsApi = isMockDataSource()
  ? mockPartService
  : new PartService()
