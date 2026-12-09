<script setup lang="ts">
// Wraps a page section: shows loading or error states, and the slot once data is ready.
import { ApiError } from '@/api/errors'
import { computed } from 'vue'

const props = defineProps<{
  loading: boolean
  error: Error | null
  ready: boolean
}>()

const emit = defineEmits<{ retry: [] }>()

const message = computed(() => {
  const e = props.error
  if (!e) return ''
  if (e instanceof ApiError && e.status === 404) return e.message || 'Not found.'
  return 'Couldn’t load this data. The server may be down or still updating.'
})
const isNotFound = computed(() => props.error instanceof ApiError && props.error.status === 404)
</script>

<template>
  <div v-if="error" class="state state--error" role="alert">
    <p>{{ message }}</p>
    <button v-if="!isNotFound" type="button" @click="emit('retry')">Try again</button>
  </div>
  <div v-else-if="!ready && loading" class="state" aria-busy="true">Loading…</div>
  <slot v-else-if="ready" />
</template>

<style scoped>
.state {
  padding: 2rem 0;
  color: var(--text-muted);
}
.state--error {
  color: var(--text);
}
.state--error button {
  margin-top: 0.5rem;
}
</style>
