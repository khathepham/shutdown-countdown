<script setup lang="ts">
// A row of steps from House subcommittee to Enacted, filled up to the furthest stage reached.
import { computed } from 'vue'
import { PROGRESS_STAGES, STAGE_LABELS, stageIndex } from '@/api/stages'
import type { Stage, StageEventSummary } from '@/api/types'
import { formatDate } from '@/utils/format'

const props = defineProps<{
  furthest: Stage | null
  stages: Partial<Record<Stage, StageEventSummary>>
}>()

const steps = computed(() => {
  const reached = props.furthest ? stageIndex(props.furthest) : -1
  return PROGRESS_STAGES.map((stage) => {
    const event = props.stages[stage]
    const done = stageIndex(stage) <= reached
    const when = event ? ` on ${formatDate(event.date)}` : ''
    const vote = event?.detail ? ` (${event.detail})` : ''
    return {
      stage,
      done,
      current: stage === props.furthest,
      title: `${STAGE_LABELS[stage]}${done ? when + vote : ': not yet'}`,
    }
  })
})
</script>

<template>
  <ol
    class="progress"
    :aria-label="`Progress: ${furthest ? STAGE_LABELS[furthest] : 'not started'}`"
  >
    <li
      v-for="step in steps"
      :key="step.stage"
      :class="{ done: step.done, current: step.current }"
      :title="step.title"
    >
      <span class="visually-hidden">{{ step.title }}</span>
    </li>
  </ol>
</template>

<style scoped>
.progress {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 3px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.progress li {
  height: 8px;
  border-radius: 2px;
  background: var(--track);
}
.progress li.done {
  background: var(--accent);
}
.progress li.current {
  box-shadow: 0 0 0 2px var(--accent-ring);
}
</style>
