/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import CustomerPage from '../pages/customer-page'
import type { Customer } from '../types/customer'

const customer: Customer = {
  id: 'c1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '555-0100',
  company: 'Analytical Engines',
  totalOrders: 3,
  lastOrder: '2026-07-01',
  totalSpent: 420,
  status: 'active',
}

describe('CustomerPage unavailable and empty states', () => {
  afterEach(cleanup)

  it('explains the failure instead of listing customers or showing a dash', () => {
    render(<CustomerPage customers={[customer]} unavailable />)

    expect(screen.queryByText('Ada Lovelace')).toBeNull()
    expect(screen.queryByText('-')).toBeNull()
    expect(screen.getByText(/data unavailable/i)).toBeTruthy()
    expect(screen.queryByText(/no customers found/i)).toBeNull()
  })

  it('says no customers were found when the list loads empty', () => {
    render(<CustomerPage customers={[]} />)

    expect(screen.getByText(/no customers found/i)).toBeTruthy()
    expect(screen.queryByText(/data unavailable/i)).toBeNull()
  })
})
