import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import type { FySummary } from '@/api/types'
import { mockGet } from '@/mocks/handlers'

describe('mock API', () => {
  it('answers contract paths', async () => {
    const summary = await mockGet<FySummary>('/fy/2027/summary')
    expect(summary.subcommittees).toHaveLength(12)
  })

  it('ignores query strings when matching', async () => {
    await expect(mockGet('/fy/2027/changes?limit=5')).resolves.toBeTruthy()
  })

  it('returns 404s like the real server would', async () => {
    await expect(mockGet('/fy/1999/summary')).rejects.toBeInstanceOf(ApiError)
    await expect(mockGet('/nope')).rejects.toMatchObject({ status: 404 })
  })

  it('hands out copies, so pages cannot change the fixtures', async () => {
    const a = await mockGet<FySummary>('/fy/2027/summary')
    a.subcommittees.pop()
    const b = await mockGet<FySummary>('/fy/2027/summary')
    expect(b.subcommittees).toHaveLength(12)
  })
})
