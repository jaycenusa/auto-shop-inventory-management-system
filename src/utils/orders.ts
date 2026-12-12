import type {
  OrderStatus,
  OrderStatusFilter,
  ServiceOrder,
} from '../types/service-order'
import { ORDER_STATUSES } from '../types/service-order'

export const ORDER_STATUS_FILTERS: OrderStatusFilter[] = ['all', ...ORDER_STATUSES]

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  pending: 'confirmed',
  confirmed: 'in-service',
  'in-service': 'completed',
  completed: null,
  cancelled: null,
}

export function nextOrderStatus(status: OrderStatus): OrderStatus | null {
  return NEXT_STATUS[status]
}

export function canAdvanceOrder(status: OrderStatus): boolean {
  return nextOrderStatus(status) !== null
}

export function canCancelOrder(status: OrderStatus): boolean {
  return status !== 'completed' && status !== 'cancelled'
}

export function isActiveOrder(order: ServiceOrder): boolean {
  return order.status === 'pending' || order.status === 'confirmed' || order.status === 'in-service'
}

export function countPendingOrders(orders: ServiceOrder[]): number {
  return orders.filter(order => order.status === 'pending').length
}

export function countActiveOrders(orders: ServiceOrder[]): number {
  return orders.filter(isActiveOrder).length
}

export function filterOrders(
  orders: ServiceOrder[],
  status: OrderStatusFilter,
): ServiceOrder[] {
  return status === 'all' ? orders : orders.filter(order => order.status === status)
}

export function advanceOrderStatus(order: ServiceOrder): ServiceOrder {
  const next = nextOrderStatus(order.status)
  return next ? { ...order, status: next } : order
}

export function cancelOrder(order: ServiceOrder): ServiceOrder {
  return canCancelOrder(order.status) ? { ...order, status: 'cancelled' } : order
}

export function advanceOrders(orders: ServiceOrder[], id: string): ServiceOrder[] {
  return orders.map(order => (order.id === id ? advanceOrderStatus(order) : order))
}

export function cancelOrders(orders: ServiceOrder[], id: string): ServiceOrder[] {
  return orders.map(order => (order.id === id ? cancelOrder(order) : order))
}

export function prependOrder(orders: ServiceOrder[], order: ServiceOrder): ServiceOrder[] {
  return [order, ...orders]
}
