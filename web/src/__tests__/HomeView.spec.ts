import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

// Renders the home page against the mock API, the way it runs with VITE_USE_MOCKS=true.
describe('HomeView', () => {
  it('shows all 12 bills for the year', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'fy', component: HomeView },
        { path: '/bills/:congress/:type/:number', name: 'bill', component: HomeView },
      ],
    })
    const wrapper = mount(HomeView, { props: { fy: 2027 }, global: { plugins: [router] } })
    // The mock API is loaded with a dynamic import, so wait for the cards to appear.
    await vi.waitFor(async () => {
      await flushPromises()
      expect(wrapper.findAll('article.card')).toHaveLength(12)
    })
    expect(wrapper.text()).toContain('Funded by a continuing resolution')
    expect(wrapper.text()).toContain('Recent changes')
  })
})
