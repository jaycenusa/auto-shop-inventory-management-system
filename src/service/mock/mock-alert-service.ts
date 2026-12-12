import type { Part } from '../../types/part'
import type { StockAlert } from '../../types/alert'
import { getStatus } from '../../utils/status'
import { mockPartService } from './mock-part-service'

type PartsSource = () => Promise<Part[]>

/**
 * In-memory stand-in for `AlertService`. Alerts are worked out from the mock
 * parts on every call, so a checkout or stock edit shows up on the next visit,
 * as it would with the backend.
 */
export class MockAlertService {
  private readonly getParts: PartsSource

  constructor(getParts: PartsSource = () => mockPartService.list()) {
    this.getParts = getParts
  }

  async list(): Promise<StockAlert[]> {
    const parts = await this.getParts()
    return parts.flatMap(part => {
      const status = getStatus(part)
      if (status === 'ok') return []
      return [{
        sku: part.sku,
        name: part.name,
        stock: part.stock,
        threshold: part.threshold,
        status,
      }]
    })
  }
}

export const mockAlertService = new MockAlertService()
