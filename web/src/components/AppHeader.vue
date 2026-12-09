<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { usingMocks } from '@/api/client'
import { useMeta } from '@/composables/useMeta'
import { formatTimestamp } from '@/utils/format'

const { meta } = useMeta()
const route = useRoute()
const router = useRouter()

// The fiscal year in the URL, or the current one from /api/meta.
const fy = computed(() => {
  const fromRoute = Number(route.params.fy)
  return Number.isFinite(fromRoute) && fromRoute > 0 ? fromRoute : meta.value?.current_fy
})

function changeFy(event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  // Stay on the same kind of page when switching years.
  const name = route.name === 'departments' ? 'departments' : 'fy'
  void router.push({ name, params: { fy: value } })
}
</script>

<template>
  <header class="header">
    <div class="inner">
      <RouterLink to="/" class="brand">
        Shutdown Countdown
        <span class="tagline">Federal appropriations, bill by bill</span>
      </RouterLink>

      <nav aria-label="Main">
        <RouterLink v-if="fy" :to="{ name: 'fy', params: { fy } }">Overview</RouterLink>
        <RouterLink v-if="fy" :to="{ name: 'departments', params: { fy } }">Departments</RouterLink>
        <RouterLink :to="{ name: 'about' }">About the data</RouterLink>
      </nav>

      <div class="meta">
        <label v-if="meta && meta.fiscal_years.length > 1">
          <span class="visually-hidden">Fiscal year</span>
          <select :value="fy" @change="changeFy">
            <option v-for="year in [...meta.fiscal_years].reverse()" :key="year" :value="year">
              FY{{ year }}
            </option>
          </select>
        </label>
        <span v-if="meta" class="updated" :title="meta.last_updated">
          Updated {{ formatTimestamp(meta.last_updated) }}
        </span>
      </div>
    </div>
    <p v-if="usingMocks" class="mock-note">
      Sample data: the site isn’t connected to the API yet. Figures are placeholders.
    </p>
  </header>
</template>

<style scoped>
.header {
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}
.inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0.9rem 1.25rem;
}
.brand {
  display: flex;
  flex-direction: column;
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--text);
  text-decoration: none;
}
.tagline {
  font-weight: 400;
  font-size: 0.8rem;
  color: var(--text-muted);
}
nav {
  display: flex;
  gap: 1rem;
}
nav a {
  color: var(--text-muted);
  text-decoration: none;
}
nav a.router-link-active {
  color: var(--text);
  font-weight: 600;
}
.meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-left: auto;
  font-size: 0.85rem;
  color: var(--text-muted);
}
.mock-note {
  margin: 0;
  padding: 0.4rem 1.25rem;
  text-align: center;
  font-size: 0.85rem;
  background: var(--warn-bg);
  color: var(--text);
}
</style>
