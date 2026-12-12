import type { CartItem } from '../types/cart'
import type { ServiceOrder } from '../types/service-order'
import { toCartItem } from '../utils/cart'
import { SEED_PARTS } from './seed_parts'

/** A cart line priced from the seed part, exactly as checkout would price it. */
function line(partId: string, quantity: number): CartItem {
  const part = SEED_PARTS.find(p => p.id === partId)
  if (!part) throw new Error(`seed_orders: unknown part ${partId}`)
  return { ...toCartItem(part), quantity }
}

function order(
  fields: Omit<ServiceOrder, 'total' | 'deposit' | 'balanceDueDate' | 'isReserve'> &
    Partial<Pick<ServiceOrder, 'deposit' | 'balanceDueDate' | 'isReserve'>>,
): ServiceOrder {
  const total = fields.items.reduce((sum, i) => sum + i.unitServicePrice * i.quantity, 0)
  return {
    isReserve: false,
    deposit: 0,
    balanceDueDate: '',
    ...fields,
    total: Math.round(total * 100) / 100,
  }
}

/** Demo service orders shown on the Orders tab of the demo site. */
export const SEED_ORDERS: ServiceOrder[] = [
  order({
    id: 'ORD-DEMO-005', customerName: 'Marcus Webb', customerPhone: '+1 555-0101',
    customerEmail: 'm.webb@autoshop.com', vin: '4T1BF1FK5CU123456',
    brand: 'Toyota', model: 'Camry', year: '2012',
    orderDate: '2026-07-14', serviceDate: '2026-07-18',
    serviceNotes: 'Timing belt due at 90k miles; customer also asked for an oil change.',
    items: [line('p4', 1), line('p1', 1)],
    createdBy: 'customer', status: 'pending',
  }),
  order({
    id: 'ORD-DEMO-004', customerName: 'Sandra Kowalski', customerPhone: '+1 555-0102',
    customerEmail: 's.kowalski@kservice.net', vin: '1HGCM82633A004352',
    brand: 'Honda', model: 'Accord', year: '2003',
    orderDate: '2026-07-13', serviceDate: '2026-07-16',
    serviceNotes: 'Squealing on braking. Replace front pads.',
    items: [line('p5', 1)],
    isReserve: true, deposit: 50, balanceDueDate: '2026-07-16',
    createdBy: 'owner', status: 'confirmed',
  }),
  order({
    id: 'ORD-DEMO-003', customerName: 'James Oduya', customerPhone: '+1 555-0103',
    customerEmail: 'james@premierparts.co', vin: '1FTFW1ET5DFC10312',
    brand: 'Ford', model: 'F-150', year: '2013',
    orderDate: '2026-07-11', serviceDate: '2026-07-14',
    serviceNotes: 'Rough idle. Replace spark plugs and front shocks.',
    items: [line('p3', 1), line('p8', 2)],
    createdBy: 'owner', status: 'in-service',
  }),
  order({
    id: 'ORD-DEMO-002', customerName: 'Tom Gunderson', customerPhone: '+1 555-0105',
    customerEmail: 'tg@roadready.com', vin: '1N4AL3AP8JC231503',
    brand: 'Nissan', model: 'Altima', year: '2018',
    orderDate: '2026-07-08', serviceDate: '2026-07-10',
    serviceNotes: 'Overheating. Head gasket replaced.',
    items: [line('p20', 1), line('p16', 1)],
    createdBy: 'owner', status: 'completed',
  }),
  order({
    id: 'ORD-DEMO-001', customerName: 'Leila Ahmadi', customerPhone: '+1 555-0106',
    customerEmail: 'lahmadi@quicklube.net', vin: 'WBA3A5C51CF256789',
    brand: 'BMW', model: '3 Series', year: '2012',
    orderDate: '2026-07-02', serviceDate: '2026-07-05',
    serviceNotes: 'Customer cancelled; going to the dealer instead.',
    items: [line('p6', 2)],
    createdBy: 'customer', status: 'cancelled',
  }),
]
