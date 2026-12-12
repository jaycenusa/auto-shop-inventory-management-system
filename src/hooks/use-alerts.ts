import { useCallback, useEffect, useMemo, useState } from 'react'
import { alertService } from '../service/alert-service'
import type { StockAlert } from '../types/alert'

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}

export type UseAlertsOptions = {
  /**
   * When set, fetches `/api/alerts` for this key.
   * Pass the active view so each alerts-tab visit triggers a request.
   * Pass `null` to skip fetching.
   */
  requestKey?: string | null
}

export function useAlerts({ requestKey = 'default' }: UseAlertsOptions = {}) {
  const [data, setData] = useState<StockAlert[]>([])
  const [loading, setLoading] = useState(requestKey != null)
  const [error, setError] = useState<Error | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    if (requestKey == null) {
      setLoading(false)
      return
    }

    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const result = await alertService.list()
        if (!cancelled) setData(result)
      } catch (e) {
        if (!cancelled) {
          setError(toError(e))
          setData([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [requestKey, reloadToken])

  const alerts = useMemo(() => data, [data])

  const reload = useCallback(() => {
    setReloadToken(t => t + 1)
  }, [])

  return { alerts, loading, error, reload }
}
