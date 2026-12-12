/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_API_BASE_URL } from '../constant/api'
import { commitCartStock } from '../utils/stock'
import type { CartItem } from '../types/cart'
import type { PartResponse } from '../types/part'

const item: CartItem = {
  partId: 'p1',
  sku: 'BRK-PAD-001',
  partName: 'Brake Pad Set',
  quantity: 2,
  unitServicePrice: 60,
  catalogStock: 12,
}

const partResponse: PartResponse = {
  id: 'p1',
  sku: 'BRK-PAD-001',
  name: 'Brake Pad Set',
  category: 'Brakes',
  stock: 12,
  threshold: 5,
  reorderQty: 20,
  unitPrice: 45.5,
  markupPct: 25,
  labourCost: 30,
  supplier: 'Bosch',
  location: 'A1',
  autoReorder: true,
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    statusText: status >= 400 ? 'Error' : 'OK',
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('commitCartStock', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('writes the reserved quantity to the parts API', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(partResponse))
      .mockResolvedValueOnce(jsonResponse({ ...partResponse, stock: 10 }))
    vi.stubGlobal('fetch', fetchMock)

    const updated = await commitCartStock([item])

    expect(updated[0]?.stock).toBe(10)
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`${DEFAULT_API_BASE_URL}/api/parts/p1`)
    const putBody = JSON.parse(String((fetchMock.mock.calls[1]?.[1] as RequestInit).body))
    expect(putBody.stock).toBe(10)
  })
})
