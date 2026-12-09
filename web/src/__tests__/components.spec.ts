import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AmountCell from '@/components/AmountCell.vue'
import CrBanner from '@/components/CrBanner.vue'

describe('AmountCell', () => {
  it('shows the amount and its change', () => {
    const wrapper = mount(AmountCell, { props: { amount: 110e9, compareTo: 100e9 } })
    expect(wrapper.text()).toContain('$110.0B')
    expect(wrapper.text()).toContain('+10.0%')
    expect(wrapper.find('.delta').classes()).toContain('up')
  })

  it('flags low-confidence figures', () => {
    const wrapper = mount(AmountCell, { props: { amount: 5e6, confidence: 'low' } })
    expect(wrapper.find('.flag').exists()).toBe(true)
  })

  it('links to the source when there is one', () => {
    const wrapper = mount(AmountCell, {
      props: { amount: 5e6, sourceUrl: 'https://www.govinfo.gov/example' },
    })
    expect(wrapper.find('a').attributes('href')).toBe('https://www.govinfo.gov/example')
  })
})

describe('CrBanner', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  const cr = { active: true, through: '2026-12-11', law: 'P.L. 119-103' }

  it('counts down to the end of the CR', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 9, 12))
    const wrapper = mount(CrBanner, { props: { cr } })
    expect(wrapper.text()).toContain('2 days left')
    expect(wrapper.classes()).toContain('soon')
  })

  it('says when funding has run out', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 12, 12))
    const wrapper = mount(CrBanner, { props: { cr } })
    expect(wrapper.text()).toContain('Ran out 1 day ago')
    expect(wrapper.classes()).toContain('lapsed')
  })
})
