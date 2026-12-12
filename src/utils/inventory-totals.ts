import type { Part } from '../types/part'
import { getStatus } from './status'

/** Catalog-wide inventory counts shown on the Inventory tab. */
export function inventoryTotals(parts: Part[]) {
  return {
    partCount: parts.length,
    unitCount: parts.reduce((sum, part) => sum + part.stock, 0),
    alertCount: parts.filter(part => getStatus(part) !== 'ok').length,
  }
}
