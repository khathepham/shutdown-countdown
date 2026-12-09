/**
 * Formats whole dollars compactly: $26.3B, $847.0M, $12.5K.
 * `null` (stage not reached) renders as the placeholder.
 */
export function formatDollars(amount: number | null | undefined, placeholder = '—'): string {
  if (amount == null) return placeholder
  const sign = amount < 0 ? '−' : ''
  const abs = Math.abs(amount)
  const units: [number, string][] = [
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ]
  for (const [size, suffix] of units) {
    if (abs >= size) return `${sign}$${(abs / size).toFixed(1)}${suffix}`
  }
  return `${sign}$${abs.toLocaleString('en-US')}`
}

/** Full figure for tooltips: $26,300,000,000. */
export function formatDollarsFull(amount: number | null | undefined): string {
  if (amount == null) return 'Not yet'
  return `${amount < 0 ? '−' : ''}$${Math.abs(amount).toLocaleString('en-US')}`
}

/** Percent change from `base` to `value`, or null when either is missing or base is 0. */
export function percentChange(
  value: number | null | undefined,
  base: number | null | undefined,
): number | null {
  if (value == null || base == null || base === 0) return null
  return ((value - base) / Math.abs(base)) * 100
}

export function formatPercent(pct: number | null): string {
  if (pct == null) return ''
  if (Math.abs(pct) < 0.05) return '0.0%'
  return `${pct > 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}%`
}

function parseIsoDate(iso: string): Date | null {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

/**
 * Formats an ISO date (YYYY-MM-DD) without time zone surprises.
 * `new Date('2026-09-02')` is midnight UTC, which shows as Sep 1 in US time zones,
 * so we build the date from its parts instead.
 */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = parseIsoDate(iso)
  if (!date) return iso
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** Timestamps (with a time and a Z) are real instants, so they go through Date normally. */
export function formatTimestamp(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const BILL_TYPE_LABELS: Record<string, string> = {
  hr: 'H.R.',
  s: 'S.',
  hjres: 'H.J.Res.',
  sjres: 'S.J.Res.',
  hconres: 'H.Con.Res.',
  sconres: 'S.Con.Res.',
  hres: 'H.Res.',
  sres: 'S.Res.',
}

/** "H.R. 6500", "S. 2010", "H.J.Res. 12". */
export function billLabel(type: string, number: number): string {
  return `${BILL_TYPE_LABELS[type.toLowerCase()] ?? type.toUpperCase()} ${number}`
}

/** Whole days from today until an ISO date; negative once it has passed. */
export function daysUntil(iso: string, today: Date = new Date()): number | null {
  const target = parseIsoDate(iso)
  if (!target) return null
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((target.getTime() - start.getTime()) / 86_400_000)
}
