import { readonly, ref, shallowRef } from 'vue'
import { api } from '@/api/client'
import type { Meta } from '@/api/types'

/**
 * App-wide "is there new data?" check.
 *
 * The ingest job updates the database on a schedule, and /api/meta reports when it last did.
 * We poll that small endpoint, and when `last_updated` moves we bump `version`.
 * Pages include `version` in what they watch, so they reload on their own.
 *
 * State lives at module level, so every component that calls useMeta() shares one poller.
 */
const POLL_MS = 5 * 60 * 1000

const meta = shallowRef<Meta | null>(null)
const error = ref<Error | null>(null)
const version = ref(0)
let started = false

async function refresh() {
  try {
    const next = await api.meta()
    if (meta.value && next.last_updated !== meta.value.last_updated) version.value++
    meta.value = next
    error.value = null
  } catch (e) {
    error.value = e instanceof Error ? e : new Error(String(e))
  }
}

function start() {
  if (started) return
  started = true
  void refresh()
  setInterval(refresh, POLL_MS)
  // Check right away when someone comes back to the tab, instead of waiting up to 5 minutes.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refresh()
  })
}

export function useMeta() {
  start()
  return { meta: readonly(meta), error: readonly(error), version: readonly(version), refresh }
}
