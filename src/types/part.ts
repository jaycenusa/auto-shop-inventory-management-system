export type PartStatus = 'ok' | 'low' | 'critical' | 'out'

export type Part = {
  id: string
  sku: string
  name: string
  category: string
  brand: string
  stock: number
  threshold: number
  reorderQty: number
  unitPrice: number
  markupPct: number
  labourCost: number
  supplier: string
  location: string
  autoReorder: boolean
}

/** Request body for POST/PUT `/api/parts` (Swagger PartRequest). */
export type PartRequest = {
  sku: string
  name: string
  category: string
  brand?: string
  unitPrice: number
  markupPct: number
  labourCost: number
  supplier: string
  location: string
  stock?: number
  threshold?: number
  reorderQty?: number
  autoReorder?: boolean
}

/** Raw API response for `/api/parts` (Swagger PartResponse). */
export type PartResponse = {
  id: string
  sku: string
  name: string
  category: string
  stock: number
  threshold: number
  reorderQty: number
  unitPrice: number
  markupPct: number
  labourCost: number
  supplier: string
  location: string
  autoReorder: boolean
  status?: string
  brand?: string
  vehicleBrand?: string
  compatibleBrands?: string[]
  brands?: string[]
}

/** Vehicle brand(s) this part fits, from whichever field the API sent. */
export function mapPartBrand(response: {
  brand?: string
  vehicleBrand?: string
  compatibleBrands?: unknown
  brands?: unknown
}): string {
  if (typeof response.brand === 'string' && response.brand.trim()) {
    return response.brand.trim()
  }
  if (typeof response.vehicleBrand === 'string' && response.vehicleBrand.trim()) {
    return response.vehicleBrand.trim()
  }
  const list = response.compatibleBrands ?? response.brands
  if (Array.isArray(list)) {
    const names = list.filter(
      (item): item is string => typeof item === 'string' && item.trim() !== '',
    ).map(item => item.trim())
    if (names.length > 0) return names.join(', ')
  }
  return ''
}

export function formatPartBrand(brand: string): string {
  return brand.trim() || '—'
}

export function mapPartResponse(response: PartResponse): Part {
  return {
    id: response.id,
    sku: response.sku,
    name: response.name,
    category: response.category,
    brand: mapPartBrand(response),
    stock: response.stock,
    threshold: response.threshold,
    reorderQty: response.reorderQty,
    unitPrice: response.unitPrice,
    markupPct: response.markupPct,
    labourCost: response.labourCost,
    supplier: response.supplier,
    location: response.location,
    autoReorder: response.autoReorder,
  }
}

export function toPartRequest(part: Part): PartRequest {
  return {
    sku: part.sku,
    name: part.name,
    category: part.category,
    brand: part.brand,
    unitPrice: part.unitPrice,
    markupPct: part.markupPct,
    labourCost: part.labourCost,
    supplier: part.supplier,
    location: part.location,
    stock: part.stock,
    threshold: part.threshold,
    reorderQty: part.reorderQty,
    autoReorder: part.autoReorder,
  }
}
