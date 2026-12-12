/**
 * @vitest-environment jsdom
 */
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { CheckoutModal } from '../components/checkout-modal'
import { CartProvider, useCart } from '../hooks/cart-context'
import type { Part } from '../types/part'
import type { ServiceOrder } from '../types/service-order'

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

function SeedThenCheckout({
  onSubmit,
}: {
  onSubmit: (order: ServiceOrder) => void
}) {
  const { addItem } = useCart()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        onClick={() => {
          addItem(pad)
          setOpen(true)
        }}
      >
        seed cart
      </button>
      {open && (
        <CheckoutModal
          customers={[]}
          mode="customer"
          onClose={() => {}}
          onSubmit={onSubmit}
        />
      )}
    </>
  )
}

describe('CheckoutModal', () => {
  afterEach(cleanup)

  it('places an order with the cart items and customer name', async () => {
    const onSubmit = vi.fn<(order: ServiceOrder) => void>()
    render(
      <CartProvider>
        <SeedThenCheckout onSubmit={onSubmit} />
      </CartProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: /seed cart/i }))
    fireEvent.change(screen.getByLabelText(/customer name/i), {
      target: { value: 'Marcus Webb' },
    })
    fireEvent.click(screen.getByRole('button', { name: /place order/i }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      customerName: 'Marcus Webb',
      createdBy: 'customer',
      status: 'pending',
      total: 60,
      items: [expect.objectContaining({ sku: 'BRK-PAD-001', quantity: 1 })],
    })
  })

  it('keeps Place Order disabled until there is a customer name', () => {
    render(
      <CartProvider>
        <SeedThenCheckout onSubmit={vi.fn()} />
      </CartProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: /seed cart/i }))

    expect(
      (screen.getByRole('button', { name: /place order/i }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
  })

  it('shows an error when placing the order fails', async () => {
    const onSubmit = vi.fn<(order: ServiceOrder) => Promise<void>>().mockRejectedValue(
      new Error('fail'),
    )
    render(
      <CartProvider>
        <SeedThenCheckout onSubmit={onSubmit} />
      </CartProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: /seed cart/i }))
    fireEvent.change(screen.getByLabelText(/customer name/i), {
      target: { value: 'Marcus Webb' },
    })
    fireEvent.click(screen.getByRole('button', { name: /place order/i }))

    await waitFor(() =>
      expect(screen.getByText(/could not update inventory/i)).toBeTruthy(),
    )
    expect(screen.getByRole('button', { name: /place order/i })).toBeTruthy()
  })
})
