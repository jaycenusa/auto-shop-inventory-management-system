/** A part or service the customer (or owner) has queued for a service order. */
export type CartItem = {
  partId: string
  sku: string
  partName: string
  quantity: number
  unitServicePrice: number
  /** Catalog stock when the line was created; used to cap quantity. */
  catalogStock: number
}
