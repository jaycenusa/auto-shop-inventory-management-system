import { mapAlertResponse, type AlertResponse, type StockAlert } from '../types/alert'
import { apiFetch } from './http'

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

export const alertService = new AlertService()
