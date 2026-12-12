import { describe, expect, it } from 'vitest'
import { resolveDataSource } from '../utils/resolve-data-source'

describe('resolveDataSource', () => {
  it('uses demo data at the site root', () => {
    expect(resolveDataSource('/', '')).toBe('mock')
    expect(resolveDataSource('/auto-shop-inventory-management-system/', '')).toBe('mock')
  })

  it('uses the live backend under /v2', () => {
    expect(resolveDataSource('/v2', '')).toBe('live')
    expect(resolveDataSource('/v2/', '')).toBe('live')
    expect(resolveDataSource('/v2/index.html', '')).toBe('live')
    expect(resolveDataSource('/auto-shop-inventory-management-system/v2/', '')).toBe('live')
  })

  it('does not treat other paths containing "v2" as live', () => {
    expect(resolveDataSource('/v22/', '')).toBe('mock')
    expect(resolveDataSource('/v2/other', '')).toBe('mock')
    expect(resolveDataSource('/mock/', '')).toBe('mock')
  })

  it('lets ?data= override the path', () => {
    expect(resolveDataSource('/', '?data=live')).toBe('live')
    expect(resolveDataSource('/v2/', '?data=mock')).toBe('mock')
    expect(resolveDataSource('/v2/', '?data=nonsense')).toBe('live')
  })
})
