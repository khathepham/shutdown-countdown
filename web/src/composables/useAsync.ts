import { onBeforeUnmount, ref, shallowRef, watch, type Ref, type WatchSource } from 'vue'

/**
 * Loads data for a page and tracks loading and error state.
 *
 * `load` gets an AbortSignal. When `source` changes (say the route goes from one bill to
 * another), the previous request is cancelled and a new one starts, so a slow answer for
 * the old page can never overwrite the new page's data.
 */
export function useAsync<T>(
  load: (signal: AbortSignal) => Promise<T>,
  source?: WatchSource<unknown>,
) {
  const data = shallowRef<T | null>(null) as Ref<T | null>
  const error = ref<Error | null>(null)
  const loading = ref(false)
  let controller: AbortController | null = null

  async function run() {
    controller?.abort()
    const current = new AbortController()
    controller = current
    loading.value = true
    error.value = null
    try {
      const result = await load(current.signal)
      if (!current.signal.aborted) data.value = result
    } catch (e) {
      if (!current.signal.aborted) error.value = e instanceof Error ? e : new Error(String(e))
    } finally {
      if (controller === current) loading.value = false
    }
  }

  if (source) watch(source, run, { immediate: true })
  else void run()

  onBeforeUnmount(() => controller?.abort())

  return { data, error, loading, reload: run }
}
