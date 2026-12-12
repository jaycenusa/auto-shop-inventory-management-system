import { describe, expect, it } from 'vitest'
import { mapAlertResponse, mapAlertStatus, matchPartForAlert } from '../types/alert'

describe('mapAlertStatus', () => {
  it('normalizes casing and accepts known statuses', () => {
    expect(mapAlertStatus('LOW')).toBe('low')
    expect(mapAlertStatus(' Critical ')).toBe('critical')
    expect(mapAlertStatus('out')).toBe('out')
  })

  it('rejects unknown or missing status values', () => {
    expect(mapAlertStatus('ok')).toBeNull()
    expect(mapAlertStatus('')).toBeNull()
    expect(mapAlertStatus(undefined)).toBeNull()
    expect(mapAlertStatus(12)).toBeNull()
  })
})

describe('mapAlertResponse', () => {
  it('maps a valid alert and coerces numeric fields', () => {
    expect(mapAlertResponse({
      sku: ' ENG-AIR-002 ',
      name: ' Air Filter ',
      stock: '12',
      threshold: 15.8,
      status: 'LOW',
    })).toEqual({
      sku: 'ENG-AIR-002',
      name: 'Air Filter',
      stock: 12,
      threshold: 15,
      status: 'low',
    })
  })

  it('keeps the alert when sku is missing', () => {
    expect(mapAlertResponse({
      name: 'Air Filter',
      stock: 12,
      threshold: 15,
      status: 'low',
    })).toEqual({
      sku: '',
      name: 'Air Filter',
      stock: 12,
      threshold: 15,
      status: 'low',
    })
  })

  it('drops alerts with missing name or invalid status', () => {
    expect(mapAlertResponse({ name: '', stock: 1, threshold: 2, status: 'low' })).toBeNull()
    expect(mapAlertResponse({ name: 'Belt', stock: 1, threshold: 2, status: 'ok' })).toBeNull()
    expect(mapAlertResponse({ stock: 1, threshold: 2, status: 'out' })).toBeNull()
  })

  it('treats non-numeric stock and threshold as zero', () => {
    expect(mapAlertResponse({
      name: 'Timing Belt',
      stock: 'n/a',
      threshold: undefined,
      status: 'critical',
    })).toEqual({
      sku: '',
      name: 'Timing Belt',
      stock: 0,
      threshold: 0,
      status: 'critical',
    })
  })
})

describe('matchPartForAlert', () => {
  const parts = [
    { sku: 'ENG-AIR-002', name: 'Air Filter' },
    { sku: 'ENG-TIM-004', name: 'Timing Belt' },
  ]

  it('prefers sku and falls back to name', () => {
    expect(matchPartForAlert(parts, { sku: 'ENG-AIR-002', name: 'Other' })?.sku).toBe('ENG-AIR-002')
    expect(matchPartForAlert(parts, { sku: '', name: 'Timing Belt' })?.sku).toBe('ENG-TIM-004')
    expect(matchPartForAlert(parts, { sku: 'NOPE', name: 'Missing' })).toBeUndefined()
  })
})
