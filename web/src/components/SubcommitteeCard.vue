<script setup lang="ts">
// One of the 12 regular appropriations bills on the home board.
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { STAGE_LABELS, latestAmountStage } from '@/api/stages'
import type { SubcommitteeSummary } from '@/api/types'
import { billLabel, formatDate } from '@/utils/format'
import AmountCell from './AmountCell.vue'
import StageProgress from './StageProgress.vue'

const props = defineProps<{ sub: SubcommitteeSummary }>()

const latest = computed(() => {
  const stage = props.sub.furthest_stage
  if (!stage) return null
  return { stage, label: STAGE_LABELS[stage], event: props.sub.stages[stage] }
})

// The headline figure: the latest stage with a topline, compared with the request.
const topline = computed(() => {
  const stage = latestAmountStage(props.sub.toplines)
  if (stage) return { label: STAGE_LABELS[stage], amount: props.sub.toplines[stage] ?? null }
  const request = props.sub.toplines.request
  if (request != null) return { label: STAGE_LABELS.request, amount: request }
  return null
})
</script>

<template>
  <article class="card">
    <h3>{{ sub.name }}</h3>

    <StageProgress :furthest="sub.furthest_stage" :stages="sub.stages" />

    <p class="status">
      <template v-if="latest">
        <strong>{{ latest.label }}</strong>
        <span v-if="latest.event">
          · {{ formatDate(latest.event.date) }}
          <span v-if="latest.event.detail">· {{ latest.event.detail }}</span>
        </span>
      </template>
      <template v-else>No action yet</template>
    </p>

    <p v-if="topline" class="topline">
      <span class="topline-label">{{ topline.label }}</span>
      <AmountCell
        :amount="topline.amount"
        :compare-to="topline.label === STAGE_LABELS.request ? null : sub.toplines.request"
        compare-label="request"
      />
    </p>

    <p v-if="sub.bills.length" class="bills">
      <RouterLink
        v-for="bill in sub.bills"
        :key="`${bill.type}${bill.number}`"
        :to="{
          name: 'bill',
          params: { congress: bill.congress, type: bill.type, number: bill.number },
        }"
      >
        {{ billLabel(bill.type, bill.number) }}
      </RouterLink>
    </p>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
}
h3 {
  margin: 0;
  font-size: 1rem;
  line-height: 1.3;
}
.status {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}
.status strong {
  color: var(--text);
  font-weight: 600;
}
.topline {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin: 0;
  font-size: 0.9rem;
}
.topline-label {
  color: var(--text-muted);
}
.bills {
  display: flex;
  gap: 0.75rem;
  margin: auto 0 0;
  font-size: 0.85rem;
}
</style>
