import { describe, expect, it } from 'vitest'
import { formatPartBrand, mapPartBrand } from '../types/part'

describe('part brand mapping', () => {
  it('prefers brand, then vehicleBrand, then compatible brand lists', () => {
    expect(mapPartBrand({ brand: ' Honda ' })).toBe('Honda')
    expect(mapPartBrand({ vehicleBrand: 'Ford' })).toBe('Ford')
    expect(mapPartBrand({ compatibleBrands: ['Toyota', 'Lexus'] })).toBe('Toyota, Lexus')
    expect(mapPartBrand({ brands: ['BMW'] })).toBe('BMW')
    expect(mapPartBrand({})).toBe('')
  })

  it('shows an em dash when the catalog has no vehicle brand', () => {
    expect(formatPartBrand('')).toBe('—')
    expect(formatPartBrand('Honda')).toBe('Honda')
  })
})
