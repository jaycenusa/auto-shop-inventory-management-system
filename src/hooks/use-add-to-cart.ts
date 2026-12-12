import { useCallback, useEffect, useState } from 'react'
import { useCart } from './cart-context'
import type { Part } from '../types/part'

const FLASH_MS = 1500

/** Add a part to the cart and remember it briefly so the button can flash "Added!". */
export function useAddToCart() {
  const { addItem } = useCart()
  const [addedId, setAddedId] = useState<string | null>(null)

  useEffect(() => {
    if (!addedId) return
    const timer = window.setTimeout(() => setAddedId(null), FLASH_MS)
    return () => window.clearTimeout(timer)
  }, [addedId])

  const add = useCallback(
    (part: Part) => {
      if (!addItem(part)) return
      setAddedId(part.id)
    },
    [addItem],
  )

  return { addedId, add }
}
