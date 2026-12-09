<script setup lang="ts">
// A department's accounts as rows and stages as columns, grouped by agency.
// Columns for stages with no figures yet are hidden, so early in the year the table stays narrow.
import { computed } from 'vue'
import { AMOUNT_STAGES, STAGE_SHORT } from '@/api/stages'
import type { Account, Stage } from '@/api/types'
import AmountCell from './AmountCell.vue'

const props = defineProps<{
  accounts: Account[]
  subcommitteeNames?: Record<string, string>
}>()

const columns = computed<Stage[]>(() =>
  AMOUNT_STAGES.filter((stage) => props.accounts.some((a) => a.amounts[stage] != null)),
)

const groups = computed(() => {
  const byAgency = new Map<string, Account[]>()
  for (const account of props.accounts) {
    const list = byAgency.get(account.agency) ?? []
    list.push(account)
    byAgency.set(account.agency, list)
  }
  return [...byAgency.entries()].map(([agency, accounts]) => ({ agency, accounts }))
})

function compareFor(account: Account, stage: Stage): number | null {
  if (stage === 'request') return account.prior_year_enacted
  return account.amounts.request?.amount ?? null
}
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th scope="col" class="name">Account</th>
          <th scope="col" class="num">Last year</th>
          <th v-for="stage in columns" :key="stage" scope="col" class="num">
            {{ STAGE_SHORT[stage] }}
          </th>
        </tr>
      </thead>
      <tbody v-for="group in groups" :key="group.agency">
        <tr class="agency">
          <th :colspan="columns.length + 2" scope="rowgroup">{{ group.agency }}</th>
        </tr>
        <tr v-for="account in group.accounts" :key="account.id">
          <th scope="row" class="name">
            {{ account.name }}
            <small v-if="subcommitteeNames?.[account.subcommittee]" class="bill">
              {{ subcommitteeNames[account.subcommittee] }} bill
            </small>
          </th>
          <td class="num">
            <AmountCell :amount="account.prior_year_enacted" />
          </td>
          <td v-for="stage in columns" :key="stage" class="num">
            <AmountCell
              :amount="account.amounts[stage]?.amount"
              :compare-to="compareFor(account, stage)"
              :compare-label="stage === 'request' ? 'last year' : 'request'"
              :confidence="account.amounts[stage]?.confidence"
              :source-url="account.amounts[stage]?.source_url"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
th,
td {
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}
thead th {
  position: sticky;
  top: 0;
  background: var(--surface);
  font-weight: 600;
  white-space: nowrap;
}
.name {
  text-align: left;
  font-weight: 400;
  min-width: 14rem;
}
.num {
  text-align: right;
}
.agency th {
  text-align: left;
  background: var(--surface-2);
  font-weight: 600;
  font-size: 0.85rem;
}
.bill {
  display: block;
  color: var(--text-muted);
  font-size: 0.75rem;
}
</style>
