<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/api/client'
import { STAGE_LABELS, stageIndex } from '@/api/stages'
import { useAsync } from '@/composables/useAsync'
import { useMeta } from '@/composables/useMeta'
import { billLabel, formatTimestamp } from '@/utils/format'
import AsyncState from '@/components/AsyncState.vue'
import CrBanner from '@/components/CrBanner.vue'
import SubcommitteeCard from '@/components/SubcommitteeCard.vue'

const props = defineProps<{ fy?: number }>()

const { meta, version } = useMeta()
const fy = computed(() => props.fy ?? meta.value?.current_fy ?? null)

// Reload when the year changes or when the ingest job publishes new data.
const { data, error, loading, reload } = useAsync(
  async (signal) => {
    if (fy.value == null) return null
    const [summary, changes] = await Promise.all([
      api.summary(fy.value, signal),
      api.changes(fy.value, 5, signal),
    ])
    return { summary, changes }
  },
  () => [fy.value, version.value],
)

// "3 of 12 passed the House" style counts.
const counts = computed(() => {
  const subs = data.value?.summary.subcommittees ?? []
  const reached = (stage: Parameters<typeof stageIndex>[0]) =>
    subs.filter((s) => s.furthest_stage && stageIndex(s.furthest_stage) >= stageIndex(stage)).length
  return [
    { label: 'Through House committee', value: reached('house_committee') },
    { label: 'Passed House', value: reached('house_passed') },
    { label: 'Passed Senate', value: subs.filter((s) => s.stages.senate_passed).length },
    { label: 'Enacted', value: reached('enacted') },
  ].map((c) => ({ ...c, total: subs.length }))
})
</script>

<template>
  <div class="page">
    <h1 v-if="fy">Fiscal year {{ fy }} appropriations</h1>

    <AsyncState
      :loading="loading || fy == null"
      :error="error"
      :ready="data != null"
      @retry="reload"
    >
      <template v-if="data">
        <CrBanner v-if="data.summary.cr" :cr="data.summary.cr" />

        <ul class="counts">
          <li v-for="c in counts" :key="c.label">
            <strong>{{ c.value }}</strong> of {{ c.total }}
            <span>{{ c.label }}</span>
          </li>
        </ul>

        <section>
          <h2>The 12 regular bills</h2>
          <div class="grid">
            <SubcommitteeCard
              v-for="sub in data.summary.subcommittees"
              :key="sub.slug"
              :sub="sub"
            />
          </div>
        </section>

        <section v-if="data.changes.changes.length">
          <h2>Recent changes</h2>
          <ul class="changes">
            <li v-for="(change, i) in data.changes.changes" :key="i">
              <time :datetime="change.at">{{ formatTimestamp(change.at) }}</time>
              <span>{{ change.summary }}</span>
              <RouterLink
                v-if="change.bill"
                :to="{
                  name: 'bill',
                  params: {
                    congress: change.bill.congress,
                    type: change.bill.type,
                    number: change.bill.number,
                  },
                }"
              >
                {{ billLabel(change.bill.type, change.bill.number) }}
              </RouterLink>
              <small v-if="change.stage" class="stage">{{ STAGE_LABELS[change.stage] }}</small>
            </li>
          </ul>
        </section>
      </template>
    </AsyncState>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
h1 {
  margin: 0;
}
h2 {
  font-size: 1.15rem;
  margin: 0 0 0.75rem;
}
.counts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.75rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.counts li {
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-muted);
}
.counts strong {
  font-size: 1.5rem;
  color: var(--text);
}
.counts span {
  display: block;
  font-size: 0.85rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
}
.changes {
  list-style: none;
  margin: 0;
  padding: 0;
}
.changes li {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--border);
}
.changes time {
  color: var(--text-muted);
  min-width: 8rem;
}
.stage {
  color: var(--text-muted);
}
</style>
