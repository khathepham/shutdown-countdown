<script setup lang="ts">
// The headline for the year: is the government running on a continuing resolution,
// and how long until it runs out?
import { computed } from 'vue'
import type { ContinuingResolution } from '@/api/types'
import { daysUntil, formatDate } from '@/utils/format'

const props = defineProps<{ cr: ContinuingResolution }>()

const days = computed(() => (props.cr.through ? daysUntil(props.cr.through) : null))

const countdown = computed(() => {
  const d = days.value
  if (d == null) return ''
  if (d > 1) return `${d} days left`
  if (d === 1) return '1 day left'
  if (d === 0) return 'Runs out today'
  return `Ran out ${-d} day${d === -1 ? '' : 's'} ago`
})

const urgency = computed(() => {
  const d = days.value
  if (d == null) return 'calm'
  if (d < 0) return 'lapsed'
  if (d <= 7) return 'soon'
  return 'calm'
})
</script>

<template>
  <section v-if="cr.active" class="cr" :class="urgency" aria-live="polite">
    <div>
      <p class="label">Funded by a continuing resolution</p>
      <p class="through">
        Through <strong>{{ formatDate(cr.through) }}</strong>
        <span v-if="cr.law" class="law">({{ cr.law }})</span>
      </p>
    </div>
    <p v-if="countdown" class="countdown">{{ countdown }}</p>
  </section>
</template>

<style scoped>
.cr {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
  border-left: 4px solid var(--accent);
}
.cr.soon {
  border-left-color: var(--warn);
}
.cr.lapsed {
  border-left-color: var(--danger);
}
.label {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-muted);
}
.through {
  margin: 0.15rem 0 0;
}
.law {
  color: var(--text-muted);
  margin-left: 0.25rem;
}
.countdown {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.soon .countdown {
  color: var(--warn);
}
.lapsed .countdown {
  color: var(--danger);
}
</style>
