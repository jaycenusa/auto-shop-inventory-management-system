export type AlertStatus = 'low' | 'critical' | 'out'

/** Raw API response for GET `/api/alerts` (Swagger AlertResponse). */
export type AlertResponse = {
  sku?: string
  name?: string
  stock?: number | string
  threshold?: number | string
  status?: string
}

/** Mapped stock alert shown on the Alerts tab. */
export type StockAlert = {
  sku: string
  name: string
  stock: number
  threshold: number
  status: AlertStatus
}

export function mapAlertStatus(value: unknown): AlertStatus | null {
  if (typeof value !== 'string') return null
  const status = value.trim().toLowerCase()
  if (status === 'low' || status === 'critical' || status === 'out') return status
  return null
}

function toCount(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.trunc(n))
}

export function matchPartForAlert<T extends { sku: string; name: string }>(
  parts: T[],
  alert: Pick<StockAlert, 'sku' | 'name'>,
): T | undefined {
  if (alert.sku) {
    const bySku = parts.find(part => part.sku === alert.sku)
    if (bySku) return bySku
  }
  return parts.find(part => part.name === alert.name)
}

export function mapAlertResponse(response: AlertResponse): StockAlert | null {
  const status = mapAlertStatus(response.status)
  if (!status) return null
  const name = typeof response.name === 'string' ? response.name.trim() : ''
  if (!name) return null
  const sku = typeof response.sku === 'string' ? response.sku.trim() : ''
  return {
    sku,
    name,
    stock: toCount(response.stock),
    threshold: toCount(response.threshold),
    status,
  }
}
