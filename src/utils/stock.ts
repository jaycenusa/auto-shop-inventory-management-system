import { partService } from '../service/part-service'
import type { CartItem } from '../types/cart'
import type { Part } from '../types/part'

/** Persist cart reservations to `/api/parts` after a successful order. */
export async function commitCartStock(items: CartItem[]): Promise<Part[]> {
  return Promise.all(
    items.map(item => partService.decrementStock(item.partId, item.quantity)),
  )
}
