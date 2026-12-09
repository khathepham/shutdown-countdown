// Types for the API contract in docs/PLAN.md, section 5.
// If the backend uses FastAPI, these can later be generated from its OpenAPI spec
// (for example with openapi-typescript) instead of being written by hand.

/** Stages in the order a bill moves through them. */
export const STAGES = [
  'request',
  'house_subcommittee',
  'house_committee',
  'house_passed',
  'senate_subcommittee',
  'senate_committee',
  'senate_passed',
  'final_passage',
  'enacted',
] as const

export type Stage = (typeof STAGES)[number]

/** Whole dollars. `null` means the stage hasn't happened, which is not the same as 0. */
export type Dollars = number | null

export type Confidence = 'high' | 'medium' | 'low'

export interface Meta {
  last_updated: string // ISO timestamp, UTC
  current_fy: number
  fiscal_years: number[]
}

export interface StageEventSummary {
  date: string // ISO date
  detail?: string | null // e.g. a vote tally "213-210" or a report number
}

export interface BillRef {
  congress: number
  type: string // "hr", "s", "hjres", ...
  number: number
  chamber: 'house' | 'senate'
}

export interface ContinuingResolution {
  active: boolean
  through: string | null // ISO date the CR runs out
  law: string | null // e.g. "P.L. 119-103"
}

export interface SubcommitteeSummary {
  slug: string
  name: string
  furthest_stage: Stage | null
  stages: Partial<Record<Stage, StageEventSummary>>
  toplines: Partial<Record<Stage, Dollars>>
  bills: BillRef[]
}

export interface FySummary {
  fy: number
  cr: ContinuingResolution | null
  subcommittees: SubcommitteeSummary[]
}

export interface DepartmentListItem {
  slug: string
  name: string
  totals: Partial<Record<Stage, Dollars>>
}

export interface DepartmentList {
  fy: number
  departments: DepartmentListItem[]
}

export interface AmountAtStage {
  amount: number
  source_url: string | null
  confidence: Confidence
}

export interface Account {
  id: number
  agency: string
  name: string
  subcommittee: string
  amounts: Partial<Record<Stage, AmountAtStage | null>>
  prior_year_enacted: Dollars
}

export interface Department {
  fy: number
  slug: string
  name: string
  totals: Partial<Record<Stage, Dollars>>
  accounts: Account[]
}

export interface TimelineEntry {
  date: string
  stage: Stage | null // null for actions that don't move a stage
  text: string
  detail?: string | null
  source_url?: string | null
}

export interface TextVersion {
  code: string // "rh", "eh", "rs", "es", "enr", ...
  date: string
  xml_url: string | null
  pdf_url: string | null
}

export interface Bill {
  congress: number
  type: string
  number: number
  title: string
  fy: number
  kind: 'regular' | 'minibus' | 'omnibus' | 'cr' | 'supplemental'
  subcommittees: string[]
  congress_gov_url: string | null
  timeline: TimelineEntry[]
  text_versions: TextVersion[]
}

export interface Change {
  at: string // ISO timestamp
  summary: string
  bill?: BillRef | null
  stage?: Stage | null
}

export interface ChangeList {
  fy: number
  changes: Change[]
}

export interface ApiErrorBody {
  detail: string
}
