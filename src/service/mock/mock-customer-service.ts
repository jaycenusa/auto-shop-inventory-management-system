import { SEED_CUSTOMERS } from '../../constant/seed_customers'
import type {
  Customer,
  CustomerRequest,
  CustomerStats,
} from '../../types/customer'
import type { CustomerListFilters } from '../customer-service'

/**
 * In-memory stand-in for `CustomerService`, backed by the demo seed data.
 * Same async shape as the live service; changes last until the page reloads.
 */
export class MockCustomerService {
  private customers: Customer[]
  private nextId: number

  constructor(seed: Customer[] = SEED_CUSTOMERS) {
    this.customers = seed.map(c => ({ ...c }))
    this.nextId = seed.length + 1
  }

  async list(filters: CustomerListFilters = {}): Promise<Customer[]> {
    const q = filters.q?.toLowerCase().trim()
    const status = filters.status ?? 'all'
    return this.customers
      .filter(c => status === 'all' || c.status === status)
      .filter(
        c =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q),
      )
      .map(c => ({ ...c }))
  }

  async get(id: string): Promise<Customer> {
    return { ...this.find(id) }
  }

  async getStats(): Promise<CustomerStats> {
    return {
      totalCustomers: this.customers.length,
      activeCustomers: this.customers.filter(c => c.status === 'active').length,
      totalOrders: this.customers.reduce((sum, c) => sum + c.totalOrders, 0),
      totalRevenue: this.customers.reduce((sum, c) => sum + c.totalSpent, 0),
    }
  }

  async create(data: CustomerRequest): Promise<Customer> {
    const customer: Customer = {
      id: `c${this.nextId++}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      totalOrders: data.totalOrders ?? 0,
      lastOrder: data.lastOrder ?? '',
      totalSpent: data.totalSpent,
      status: data.status,
    }
    this.customers = [...this.customers, customer]
    return { ...customer }
  }

  async update(id: string, data: CustomerRequest): Promise<Customer> {
    const current = this.find(id)
    const updated: Customer = {
      ...current,
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      totalSpent: data.totalSpent,
      status: data.status,
      totalOrders: data.totalOrders ?? current.totalOrders,
      lastOrder: data.lastOrder ?? current.lastOrder,
    }
    this.customers = this.customers.map(c => (c.id === id ? updated : c))
    return { ...updated }
  }

  private find(id: string): Customer {
    const customer = this.customers.find(c => c.id === id)
    if (!customer) throw new Error(`MockCustomerService: customer ${id} not found`)
    return customer
  }
}

export const mockCustomerService = new MockCustomerService()
