<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/api/client'
import { AMOUNT_STAGES, STAGE_SHORT } from '@/api/stages'
import { useAsync } from '@/composables/useAsync'
import { useMeta } from '@/composables/useMeta'
import AmountCell from '@/components/AmountCell.vue'
import AsyncState from '@/components/AsyncState.vue'

const props = defineProps<{ fy: number }>()
const { version } = useMeta()

const { data, error, loading, reload } = useAsync(
  (signal) => api.departments(props.fy, signal),
  () => [props.fy, version.value],
)

const columns = computed(() =>
  AMOUNT_STAGES.filter((stage) => data.value?.departments.some((d) => d.totals[stage] != null)),
)
</script>

<template>
  <div class="page">
    <h1>Departments, FY{{ fy }}</h1>
    <p class="intro">
      Totals across every bill that funds each department. Changes are measured against the
      President’s request.
    </p>

    <AsyncState :loading="loading" :error="error" :ready="data != null" @retry="reload">
      <div v-if="data" class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col" class="name">Department</th>
              <th v-for="stage in columns" :key="stage" scope="col" class="num">
                {{ STAGE_SHORT[stage] }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dept in data.departments" :key="dept.slug">
              <th scope="row" class="name">
                <RouterLink :to="{ name: 'department', params: { fy, slug: dept.slug } }">
                  {{ dept.name }}
                </RouterLink>
              </th>
              <td v-for="stage in columns" :key="stage" class="num">
                <AmountCell
                  :amount="dept.totals[stage]"
                  :compare-to="stage === 'request' ? null : dept.totals.request"
                  compare-label="request"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AsyncState>
  </div>
</template>

<style scoped>
h1 {
  margin: 0;
}
.intro {
  color: var(--text-muted);
  margin: 0.25rem 0 1.25rem;
}
.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  padding: 0.65rem 0.75rem;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}
thead th {
  font-weight: 600;
  white-space: nowrap;
}
.name {
  text-align: left;
  font-weight: 400;
}
.num {
  text-align: right;
}
</style>
