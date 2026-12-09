<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/api/client'
import { AMOUNT_STAGES, STAGE_LABELS } from '@/api/stages'
import { useAsync } from '@/composables/useAsync'
import { useMeta } from '@/composables/useMeta'
import AccountTable from '@/components/AccountTable.vue'
import AmountCell from '@/components/AmountCell.vue'
import AsyncState from '@/components/AsyncState.vue'

const props = defineProps<{ fy: number; slug: string }>()
const { version } = useMeta()

// The summary gives us subcommittee names, to label which bill funds each account.
const { data, error, loading, reload } = useAsync(
  async (signal) => {
    const [department, summary] = await Promise.all([
      api.department(props.fy, props.slug, signal),
      api.summary(props.fy, signal),
    ])
    const names = Object.fromEntries(summary.subcommittees.map((s) => [s.slug, s.name]))
    return { department, names }
  },
  () => [props.fy, props.slug, version.value],
)

const totals = computed(() => {
  const t = data.value?.department.totals ?? {}
  return AMOUNT_STAGES.filter((stage) => t[stage] != null).map((stage) => ({
    stage,
    label: STAGE_LABELS[stage],
    amount: t[stage] ?? null,
  }))
})

const hasLowConfidence = computed(() =>
  data.value?.department.accounts.some((a) =>
    Object.values(a.amounts).some((x) => x?.confidence === 'low'),
  ),
)
</script>

<template>
  <div class="page">
    <p class="crumb">
      <RouterLink :to="{ name: 'departments', params: { fy } }">Departments, FY{{ fy }}</RouterLink>
    </p>

    <AsyncState :loading="loading" :error="error" :ready="data != null" @retry="reload">
      <template v-if="data">
        <h1>{{ data.department.name }}</h1>

        <ul class="totals">
          <li v-for="t in totals" :key="t.stage">
            <span>{{ t.label }}</span>
            <AmountCell
              :amount="t.amount"
              :compare-to="t.stage === 'request' ? null : data.department.totals.request"
              compare-label="request"
            />
          </li>
        </ul>

        <AccountTable :accounts="data.department.accounts" :subcommittee-names="data.names" />

        <p v-if="hasLowConfidence" class="note">
          <sup>?</sup> marks a figure the parser wasn’t sure about. Check it against the bill text.
        </p>
      </template>
    </AsyncState>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.crumb {
  margin: 0;
  font-size: 0.9rem;
}
h1 {
  margin: 0;
}
.totals {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.totals li {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
  font-size: 1.1rem;
  font-weight: 600;
}
.totals li > span {
  font-size: 0.8rem;
  font-weight: 400;
  color: var(--text-muted);
}
.totals :deep(.amount) {
  align-items: flex-start;
}
.note {
  font-size: 0.85rem;
  color: var(--text-muted);
}
.note sup {
  color: var(--warn);
  font-weight: 600;
}
</style>
