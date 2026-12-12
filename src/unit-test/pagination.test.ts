import { describe, expect, it } from 'vitest'
import { paginateItems } from '../utils/pagination'

describe('paginateItems', () => {
  const items = ['a', 'b', 'c', 'd', 'e']

  it('returns the requested page slice', () => {
    expect(paginateItems(items, 2, 2)).toEqual({
      page: 2,
      totalPages: 3,
      items: ['c', 'd'],
      rangeStart: 3,
      rangeEnd: 4,
      total: 5,
    })
  })

  it('clamps a page that is past the last page', () => {
    expect(paginateItems(items, 99, 2).page).toBe(3)
    expect(paginateItems(items, 99, 2).items).toEqual(['e'])
  })

  it('treats empty lists as a single empty page', () => {
    expect(paginateItems([], 3, 10)).toEqual({
      page: 1,
      totalPages: 1,
      items: [],
      rangeStart: 0,
      rangeEnd: 0,
      total: 0,
    })
  })

  it('uses a page size of 1 when the size is invalid', () => {
    expect(paginateItems(items, 1, 0).items).toEqual(['a'])
    expect(paginateItems(items, 1, Number.NaN).totalPages).toBe(5)
  })
})
