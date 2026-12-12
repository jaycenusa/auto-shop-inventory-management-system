import { mapAlertResponse, type AlertResponse, type StockAlert } from '../types/alert'
import { apiFetch } from './http'
import { isMockDataSource } from '../utils/resolve-data-source'
import { mockAlertService } from './mock/mock-alert-service'

export class AlertService {
  async list(): Promise<StockAlert[]> {
    const data = await apiFetch<AlertResponse[]>('/api/alerts', {
      serviceName: 'AlertService',
    })
    return (Array.isArray(data) ? data : []).flatMap(item => {
      const mapped = mapAlertResponse(item)
      return mapped ? [mapped] : []
    })
  }
}

/** What the hooks use; met by both the live and the mock service. */
export type AlertsApi = Pick<AlertService, 'list'>

/** Demo seed data by default; live backend on `/v2/` (see resolveDataSource). */
export const alertService: AlertsApi = isMockDataSource()
  ? mockAlertService
  : new AlertService()
