import { describe, expect, it } from 'vitest'
import {
  billLabel,
  daysUntil,
  formatDate,
  formatDollars,
  formatPercent,
  percentChange,
} from '@/utils/format'

describe('formatDollars', () => {
  it('uses compact units', () => {
    expect(formatDollars(26_300_000_000)).toBe('$26.3B')
    expect(formatDollars(1_154_000_000_000)).toBe('$1.2T')
    expect(formatDollars(847_000_000)).toBe('$847.0M')
    expect(formatDollars(950)).toBe('$950')
  })

  it('treats null as "not yet" and keeps 0 as a real amount', () => {
    expect(formatDollars(null)).toBe('—')
    expect(formatDollars(0)).toBe('$0')
  })

  it('shows negatives, such as rescissions', () => {
    expect(formatDollars(-2_500_000)).toBe('−$2.5M')
  })
})

describe('percentChange', () => {
  it('compares against a base', () => {
    expect(percentChange(110, 100)).toBeCloseTo(10)
    expect(formatPercent(percentChange(90, 100))).toBe('−10.0%')
  })

  it('returns null when it cannot compare', () => {
    expect(percentChange(null, 100)).toBeNull()
    expect(percentChange(100, null)).toBeNull()
    expect(percentChange(100, 0)).toBeNull()
  })
})

describe('dates', () => {
  it('formats ISO dates without shifting the day across time zones', () => {
    expect(formatDate('2026-09-02')).toBe('Sep 2, 2026')
  })

  it('counts days until a deadline', () => {
    const today = new Date(2026, 11, 9) // Dec 9, 2026 (months are 0-based)
    expect(daysUntil('2026-12-11', today)).toBe(2)
    expect(daysUntil('2026-12-09', today)).toBe(0)
    expect(daysUntil('2026-12-01', today)).toBe(-8)
  })
})

describe('billLabel', () => {
  it('uses congressional abbreviations', () => {
    expect(billLabel('hr', 6500)).toBe('H.R. 6500')
    expect(billLabel('hjres', 12)).toBe('H.J.Res. 12')
  })
})
