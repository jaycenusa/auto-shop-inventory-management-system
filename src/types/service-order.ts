import type { AppMode } from './app-mode'
import type { CartItem } from './cart'

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'in-service',
  'completed',
  'cancelled',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type OrderStatusFilter = 'all' | OrderStatus

export type ServiceOrder = {
  id: string
  customerName: string
  customerPhone: string
  customerEmail: string
  vin: string
  brand: string
  model: string
  year: string
  orderDate: string
  serviceDate: string
  serviceNotes: string
  items: CartItem[]
  isReserve: boolean
  deposit: number
  balanceDueDate: string
  total: number
  createdBy: AppMode
  status: OrderStatus
}

export type CheckoutVehicle = {
  vin: string
  make: string
  model: string
  year: string
}
