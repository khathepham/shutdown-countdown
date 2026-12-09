<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/api/client'
import { useAsync } from '@/composables/useAsync'
import { useMeta } from '@/composables/useMeta'
import { billLabel, formatDate } from '@/utils/format'
import AsyncState from '@/components/AsyncState.vue'
import StageTimeline from '@/components/StageTimeline.vue'

const props = defineProps<{ congress: number; type: string; number: number }>()
const { version } = useMeta()

const { data, error, loading, reload } = useAsync(
  (signal) => api.bill(props.congress, props.type, props.number, signal),
  () => [props.congress, props.type, props.number, version.value],
)

const KIND_LABELS = {
  regular: 'Regular appropriations bill',
  minibus: 'Minibus (several bills combined)',
  omnibus: 'Omnibus (most or all bills combined)',
  cr: 'Continuing resolution',
  supplemental: 'Supplemental appropriations',
} as const

// What each text version code means. GovInfo uses these codes in file names.
const VERSION_LABELS: Record<string, string> = {
  ih: 'Introduced in House',
  rh: 'Reported in House',
  eh: 'Passed House',
  is: 'Introduced in Senate',
  rs: 'Reported in Senate',
  es: 'Passed Senate',
  eah: 'Senate amendment, as passed House',
  eas: 'House amendment, as passed Senate',
  enr: 'Enrolled (final, sent to the President)',
}

const versions = computed(() =>
  [...(data.value?.text_versions ?? [])].sort((a, b) => a.date.localeCompare(b.date)),
)
</script>

<template>
  <div class="page">
    <AsyncState :loading="loading" :error="error" :ready="data != null" @retry="reload">
      <template v-if="data">
        <p class="eyebrow">
          {{ billLabel(data.type, data.number) }} · {{ data.congress }}th Congress ·
          {{ KIND_LABELS[data.kind] }}
        </p>
        <h1>{{ data.title }}</h1>
        <p class="links">
          <RouterLink :to="{ name: 'fy', params: { fy: data.fy } }"
            >FY{{ data.fy }} overview</RouterLink
          >
          <a
            v-if="data.congress_gov_url"
            :href="data.congress_gov_url"
            target="_blank"
            rel="noopener"
          >
            On Congress.gov
          </a>
        </p>

        <div class="columns">
          <section>
            <h2>Timeline</h2>
            <StageTimeline :entries="data.timeline" />
          </section>

          <section v-if="versions.length">
            <h2>Bill text</h2>
            <ul class="versions">
              <li v-for="v in versions" :key="v.code">
                <span>
                  <strong>{{ VERSION_LABELS[v.code] ?? v.code.toUpperCase() }}</strong>
                  <small>{{ formatDate(v.date) }}</small>
                </span>
                <span class="formats">
                  <a v-if="v.pdf_url" :href="v.pdf_url" target="_blank" rel="noopener">PDF</a>
                  <a v-if="v.xml_url" :href="v.xml_url" target="_blank" rel="noopener">XML</a>
                </span>
              </li>
            </ul>
          </section>
        </div>
      </template>
    </AsyncState>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.eyebrow {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.9rem;
}
h1 {
  margin: 0;
  font-size: 1.5rem;
  line-height: 1.3;
}
h2 {
  font-size: 1.1rem;
  margin: 0 0 0.75rem;
}
.links {
  display: flex;
  gap: 1rem;
  margin: 0 0 1rem;
}
.columns {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
}
.versions {
  list-style: none;
  margin: 0;
  padding: 0;
}
.versions li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--border);
}
.versions small {
  display: block;
  color: var(--text-muted);
}
.formats {
  display: flex;
  gap: 0.5rem;
}
@media (max-width: 720px) {
  .columns {
    grid-template-columns: 1fr;
  }
}
</style>
