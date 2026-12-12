export type DataSource = 'live' | 'mock'

/** Matches a path ending in `/v2`, `/v2/` or `/v2/index.html`. */
const LIVE_PATH = /\/v2(\/(index\.html)?)?$/i

/**
 * Decide where parts, customers, reorders and alerts come from for this page load.
 * - `…/v2/` → the AutoShop backend at `DEFAULT_API_BASE_URL`
 * - anything else → in-memory seed data (demo; changes reset on reload)
 *
 * Optional query override: ?data=mock | ?data=live
 */
export function resolveDataSource(
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/',
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): DataSource {
  const override = new URLSearchParams(search).get('data')
  if (override === 'mock' || override === 'live') {
    return override
  }
  return LIVE_PATH.test(pathname) ? 'live' : 'mock'
}

export function isMockDataSource(): boolean {
  return resolveDataSource() === 'mock'
}
