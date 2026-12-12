/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { CartPanel } from '../components/cart-panel'
import { CartProvider, useCart } from '../hooks/cart-context'
import type { Part } from '../types/part'

const pad: Part = {
  id: 'p1',
  sku: 'BRK-PAD-001',
  name: 'Brake Pad Set',
    category: 'Brakes',
    brand: 'Honda',
    stock: 12,
  threshold: 5,
  reorderQty: 20,
  unitPrice: 40,
  markupPct: 25,
  labourCost: 10,
  supplier: 'Bosch',
  location: 'A1',
  autoReorder: false,
}

function SeedAndPanel({
  onCheckout,
}: {
  onCheckout: () => void
}) {
  const { addItem } = useCart()
  return (
    <>
      <button onClick={() => addItem(pad)}>seed cart</button>
      <CartPanel onClose={() => {}} onCheckout={onCheckout} />
    </>
  )
}

describe('CartPanel', () => {
  afterEach(cleanup)

  it('says the cart is empty when nothing has been added', () => {
    render(
      <CartProvider>
        <CartPanel onClose={() => {}} onCheckout={() => {}} />
      </CartProvider>,
    )

    expect(screen.getByText(/your cart is empty/i)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /checkout/i })).toBeNull()
  })

  it('lists a line, updates quantity, and checks out', () => {
    const onCheckout = vi.fn()
    render(
      <CartProvider>
        <SeedAndPanel onCheckout={onCheckout} />
      </CartProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: /seed cart/i }))

    expect(screen.getByText('Brake Pad Set')).toBeTruthy()
    expect(screen.getByText('BRK-PAD-001')).toBeTruthy()
    expect(screen.getAllByText('$60.00').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /qty \+/i }))
    expect(screen.getAllByText('$120.00').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /checkout/i }))
    expect(onCheckout).toHaveBeenCalledTimes(1)
  })

  it('removes a line back to empty', () => {
    render(
      <CartProvider>
        <SeedAndPanel onCheckout={() => {}} />
      </CartProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: /seed cart/i }))
    fireEvent.click(screen.getByRole('button', { name: /remove/i }))

    expect(screen.getByText(/your cart is empty/i)).toBeTruthy()
  })
})
