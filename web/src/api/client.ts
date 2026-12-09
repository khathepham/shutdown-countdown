import { ApiError } from './errors'
import type { Bill, ChangeList, Department, DepartmentList, FySummary, Meta } from './types'

export { ApiError }

/**
 * Where the UI gets its data.
 *
 * - VITE_USE_MOCKS=true  → answers come from src/mocks (no server needed).
 * - otherwise            → real HTTP calls to `${VITE_API_BASE}` (default "/api").
 *   In development, vite.config.ts proxies /api to your local API server.
 */
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'
const API_BASE = import.meta.env.VITE_API_BASE ?? '/api'

export const usingMocks = USE_MOCKS

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  if (USE_MOCKS) {
    // Dynamic import keeps the sample data out of the production bundle.
    const { mockGet } = await import('@/mocks/handlers')
    return mockGet<T>(path)
  }

  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  })
  if (!response.ok) {
    // The contract says errors look like {"detail": "..."}; fall back to the status text.
    let detail = response.statusText
    try {
      const body = (await response.json()) as { detail?: unknown }
      if (typeof body.detail === 'string') detail = body.detail
    } catch {
      // Body wasn't JSON; keep the status text.
    }
    throw new ApiError(response.status, detail)
  }
  return (await response.json()) as T
}

/** One function per endpoint in the contract. */
export const api = {
  meta: (signal?: AbortSignal) => getJson<Meta>('/meta', signal),
  summary: (fy: number, signal?: AbortSignal) => getJson<FySummary>(`/fy/${fy}/summary`, signal),
  departments: (fy: number, signal?: AbortSignal) =>
    getJson<DepartmentList>(`/fy/${fy}/departments`, signal),
  department: (fy: number, slug: string, signal?: AbortSignal) =>
    getJson<Department>(`/fy/${fy}/departments/${encodeURIComponent(slug)}`, signal),
  bill: (congress: number, type: string, number: number, signal?: AbortSignal) =>
    getJson<Bill>(`/bills/${congress}/${encodeURIComponent(type)}/${number}`, signal),
  changes: (fy: number, limit = 10, signal?: AbortSignal) =>
    getJson<ChangeList>(`/fy/${fy}/changes?limit=${limit}`, signal),
}
