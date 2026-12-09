import { STAGES, type Stage } from './types'

export const STAGE_LABELS: Record<Stage, string> = {
  request: 'President’s request',
  house_subcommittee: 'House subcommittee',
  house_committee: 'House committee',
  house_passed: 'Passed House',
  senate_subcommittee: 'Senate subcommittee',
  senate_committee: 'Senate committee',
  senate_passed: 'Passed Senate',
  final_passage: 'Final passage',
  enacted: 'Enacted',
}

/** Short labels for table headers. */
export const STAGE_SHORT: Record<Stage, string> = {
  request: 'Request',
  house_subcommittee: 'House subcmte',
  house_committee: 'House cmte',
  house_passed: 'House passed',
  senate_subcommittee: 'Senate subcmte',
  senate_committee: 'Senate cmte',
  senate_passed: 'Senate passed',
  final_passage: 'Final passage',
  enacted: 'Enacted',
}

/** Stages that carry dollar amounts (subcommittee marks only have dates in v1). */
export const AMOUNT_STAGES: Stage[] = [
  'request',
  'house_committee',
  'house_passed',
  'senate_committee',
  'senate_passed',
  'enacted',
]

/** Stages shown on the progress bar. The request isn't a congressional step. */
export const PROGRESS_STAGES: Stage[] = STAGES.filter((s) => s !== 'request')

export function stageIndex(stage: Stage): number {
  return STAGES.indexOf(stage)
}

export function isStage(value: unknown): value is Stage {
  return typeof value === 'string' && (STAGES as readonly string[]).includes(value)
}

/**
 * The latest congressional stage that has an amount, e.g. to compare it with the request.
 * Returns null when no congressional stage has an amount yet.
 */
export function latestAmountStage(amounts: Partial<Record<Stage, unknown>>): Stage | null {
  for (let i = AMOUNT_STAGES.length - 1; i >= 0; i--) {
    const stage = AMOUNT_STAGES[i]!
    if (stage !== 'request' && amounts[stage] != null) return stage
  }
  return null
}
