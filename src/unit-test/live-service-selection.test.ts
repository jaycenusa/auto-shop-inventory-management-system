/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from 'vitest'
import { PartService, partService } from '../service/part-service'
import { CustomerService, customerService } from '../service/customer-service'
import { ReorderService, reorderService } from '../service/reorder-service'
import { AlertService, alertService } from '../service/alert-service'

// vitest.config.ts serves jsdom tests from http://localhost:3000/v2/
describe('service selection under /v2', () => {
  it('uses the live backend services', () => {
    expect(window.location.pathname).toBe('/v2/')
    expect(partService).toBeInstanceOf(PartService)
    expect(customerService).toBeInstanceOf(CustomerService)
    expect(reorderService).toBeInstanceOf(ReorderService)
    expect(alertService).toBeInstanceOf(AlertService)
  })
})
