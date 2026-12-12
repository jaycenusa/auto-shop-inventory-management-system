import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_API_BASE_URL } from '../constant/api'
import { AlertService } from '../service/alert-service'
import type { AlertResponse } from '../types/alert'

const sampleResponse: AlertResponse = {
  sku: 'ENG-AIR-002',
  name: 'Air Filter',
  stock: 12,
  threshold: 15,
  status: 'low',
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    statusText: status >= 400 ? 'Error' : 'OK',
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('AlertService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('lists alerts from GET /api/alerts and maps them', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([
      sampleResponse,
      { sku: 'BRK-ROT-006', name: 'Brake Rotor (Front)', stock: 0, threshold: 8, status: 'OUT' },
      { name: '', stock: 1, threshold: 2, status: 'low' },
    ]))
    vi.stubGlobal('fetch', fetchMock)

    const service = new AlertService()
    const alerts = await service.list()

    expect(fetchMock).toHaveBeenCalledWith(
      `${DEFAULT_API_BASE_URL}/api/alerts`,
      expect.objectContaining({ headers: expect.any(Headers) }),
    )
    expect(alerts).toEqual([
      { sku: 'ENG-AIR-002', name: 'Air Filter', stock: 12, threshold: 15, status: 'low' },
      { sku: 'BRK-ROT-006', name: 'Brake Rotor (Front)', stock: 0, threshold: 8, status: 'out' },
    ])
  })

  it('returns an empty list when the payload is not an array', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ name: 'Air Filter' }))
    vi.stubGlobal('fetch', fetchMock)

    const service = new AlertService()
    expect(await service.list()).toEqual([])
  })

  it('throws when the response is not ok', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}, 500))
    vi.stubGlobal('fetch', fetchMock)

    const service = new AlertService()
    await expect(service.list()).rejects.toThrow(
      'AlertService request failed: 500 Error',
    )
  })
})
