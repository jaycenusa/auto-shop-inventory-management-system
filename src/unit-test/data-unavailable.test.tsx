/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { DataUnavailable } from '../shared/data-unavailable'

describe('DataUnavailable', () => {
  // This project runs Vitest without globals, so Testing Library's automatic
  // cleanup is not registered.
  afterEach(cleanup)

  it('explains that the data could not be loaded rather than showing a dash', () => {
    render(<DataUnavailable />)

    expect(screen.getByText(/data unavailable/i)).toBeTruthy()
    expect(screen.getByText(/could not load this from the server/i)).toBeTruthy()
    expect(screen.queryByText('-')).toBeNull()
  })

  it('announces itself to assistive technology', () => {
    render(<DataUnavailable />)

    expect(screen.getByRole('status')).toBeTruthy()
  })

  it('keeps the same message when compact', () => {
    render(<DataUnavailable compact />)

    expect(screen.getByText(/data unavailable/i)).toBeTruthy()
    expect(screen.getByText(/could not load this from the server/i)).toBeTruthy()
  })

  it('uses the portal palette when asked, so it reads on the light card', () => {
    render(<DataUnavailable palette="portal" />)

    expect(screen.getByText(/data unavailable/i).className).toContain('#1a1714')
  })

  it('passes extra layout classes through to the container', () => {
    render(<DataUnavailable className="h-[220px]" />)

    expect(screen.getByRole('status').className).toContain('h-[220px]')
  })
})
