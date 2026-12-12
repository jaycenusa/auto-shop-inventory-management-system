export const ORDER_PAGE_SIZE = 10
export const ORDER_PAGE_SIZE_OPTIONS = [5, 10, 25] as const

export type PageSlice<T> = {
  page: number
  totalPages: number
  items: T[]
  rangeStart: number
  rangeEnd: number
  total: number
}

/** Slice `items` to a 1-based page, clamping out-of-range pages. */
export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number,
): PageSlice<T> {
  const size = Math.max(1, Math.trunc(pageSize) || 1)
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / size))
  const safePage = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages)
  const start = (safePage - 1) * size
  return {
    page: safePage,
    totalPages,
    items: items.slice(start, start + size),
    rangeStart: total === 0 ? 0 : start + 1,
    rangeEnd: Math.min(start + size, total),
    total,
  }
}
