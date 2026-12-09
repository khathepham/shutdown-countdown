<script setup lang="ts">
// A bill's actions in date order. Actions that moved it to a new stage are highlighted.
import { computed } from 'vue'
import { STAGE_LABELS } from '@/api/stages'
import type { TimelineEntry } from '@/api/types'
import { formatDate } from '@/utils/format'

const props = defineProps<{ entries: TimelineEntry[] }>()

// Copy before sorting: props are read-only, and sort() changes the array in place.
const sorted = computed(() => [...props.entries].sort((a, b) => a.date.localeCompare(b.date)))
</script>

<template>
  <ol class="timeline">
    <li v-for="(entry, i) in sorted" :key="i" :class="{ milestone: entry.stage }">
      <time :datetime="entry.date">{{ formatDate(entry.date) }}</time>
      <div>
        <p v-if="entry.stage" class="stage">
          {{ STAGE_LABELS[entry.stage] }}
          <span v-if="entry.detail" class="detail">{{ entry.detail }}</span>
        </p>
        <p class="text">
          {{ entry.text }}
          <span v-if="!entry.stage && entry.detail" class="detail">{{ entry.detail }}</span>
          <a v-if="entry.source_url" :href="entry.source_url" target="_blank" rel="noopener"
            >Source</a
          >
        </p>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
  border-left: 2px solid var(--border);
}
.timeline li {
  position: relative;
  display: grid;
  grid-template-columns: 7.5rem 1fr;
  gap: 1rem;
  padding: 0.5rem 0 0.75rem 1.25rem;
}
.timeline li::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 0.85rem;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--track);
}
.timeline li.milestone::before {
  background: var(--accent);
}
time {
  color: var(--text-muted);
  font-size: 0.9rem;
  padding-top: 0.1rem;
}
.stage {
  margin: 0;
  font-weight: 600;
}
.text {
  margin: 0.1rem 0 0;
  color: var(--text-muted);
}
.detail {
  margin-left: 0.4rem;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
}
.text a {
  margin-left: 0.4rem;
}
@media (max-width: 540px) {
  .timeline li {
    grid-template-columns: 1fr;
    gap: 0.1rem;
  }
}
</style>
