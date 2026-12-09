/**
 * A tiny fake API: maps the same paths the real server will answer to sample data.
 * Unknown paths throw the same ApiError a real 404 would, so error states get exercised too.
 */
import { ApiError } from '@/api/errors'
import { bills, changeLists, departmentLists, departments, meta, summaries } from './data'

type Route = [RegExp, (match: RegExpMatchArray) => unknown]

const routes: Route[] = [
  [/^\/meta$/, () => meta],
  [/^\/fy\/(\d+)\/summary$/, (m) => summaries[Number(m[1])]],
  [/^\/fy\/(\d+)\/departments$/, (m) => departmentLists[Number(m[1])]],
  [/^\/fy\/(\d+)\/departments\/([\w-]+)$/, (m) => departments[`${m[1]}/${m[2]}`]],
  [/^\/bills\/(\d+)\/(\w+)\/(\d+)$/, (m) => bills[`${m[1]}/${m[2]}/${m[3]}`]],
  [/^\/fy\/(\d+)\/changes$/, (m) => changeLists[Number(m[1])]],
]

/** Simulated network delay, so loading states are visible while developing. */
const DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 250

export async function mockGet<T>(path: string): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
  const pathname = path.split('?')[0] ?? path
  for (const [pattern, handler] of routes) {
    const match = pathname.match(pattern)
    if (match) {
      const result = handler(match)
      if (result === undefined) throw new ApiError(404, 'No sample data for this page.')
      // structuredClone so a page can't accidentally modify the shared fixtures.
      return structuredClone(result) as T
    }
  }
  throw new ApiError(404, `Not found: ${pathname}`)
}
