<script setup lang="ts">
// One dollar figure, with its change against a comparison figure (usually the request)
// and a marker when the ingest job wasn't confident it parsed the amount correctly.
import { computed } from 'vue'
import type { Confidence } from '@/api/types'
import { formatDollars, formatDollarsFull, formatPercent, percentChange } from '@/utils/format'

const props = defineProps<{
  amount: number | null | undefined
  compareTo?: number | null
  compareLabel?: string
  confidence?: Confidence
  sourceUrl?: string | null
}>()

const pct = computed(() => percentChange(props.amount, props.compareTo))
const direction = computed(() => {
  if (pct.value == null || Math.abs(pct.value) < 0.05) return 'flat'
  return pct.value > 0 ? 'up' : 'down'
})
const title = computed(() => {
  const parts = [formatDollarsFull(props.amount)]
  if (pct.value != null && props.compareLabel) {
    parts.push(`${formatPercent(pct.value)} vs ${props.compareLabel}`)
  }
  if (props.confidence === 'low') parts.push('Low confidence: check the bill text')
  return parts.join(' · ')
})
</script>

<template>
  <span class="amount" :title="title">
    <component
      :is="sourceUrl ? 'a' : 'span'"
      :href="sourceUrl ?? undefined"
      target="_blank"
      rel="noopener"
      class="figure"
      >{{ formatDollars(amount) }}</component
    ><sup v-if="confidence === 'low'" class="flag" aria-label="low confidence">?</sup>
    <small v-if="pct != null" class="delta" :class="direction">{{ formatPercent(pct) }}</small>
  </span>
</template>

<style scoped>
.amount {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  font-variant-numeric: tabular-nums;
}
.figure {
  white-space: nowrap;
}
.flag {
  color: var(--warn);
  font-weight: 600;
  margin-left: 1px;
}
.delta {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.delta.up {
  color: var(--up);
}
.delta.down {
  color: var(--down);
}
</style>
