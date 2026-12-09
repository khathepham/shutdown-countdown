import { describe, expect, it } from 'vitest'
import { PROGRESS_STAGES, isStage, latestAmountStage, stageIndex } from '@/api/stages'

describe('stages', () => {
  it('orders stages from request to enactment', () => {
    expect(stageIndex('request')).toBeLessThan(stageIndex('house_committee'))
    expect(stageIndex('senate_passed')).toBeLessThan(stageIndex('enacted'))
  })

  it('leaves the request off the progress bar', () => {
    expect(PROGRESS_STAGES).not.toContain('request')
    expect(PROGRESS_STAGES).toHaveLength(8)
  })

  it('finds the latest congressional stage with an amount', () => {
    expect(latestAmountStage({ request: 5, house_committee: 6, house_passed: 6 })).toBe(
      'house_passed',
    )
    expect(latestAmountStage({ request: 5 })).toBeNull()
    expect(latestAmountStage({ house_committee: null })).toBeNull()
  })

  it('validates stage strings from the API', () => {
    expect(isStage('house_passed')).toBe(true)
    expect(isStage('house_floor')).toBe(false)
  })
})
