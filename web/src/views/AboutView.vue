<script setup lang="ts">
import { useMeta } from '@/composables/useMeta'
import { formatTimestamp } from '@/utils/format'

const { meta } = useMeta()
</script>

<template>
  <article class="prose">
    <h1>About the data</h1>

    <p>
      This site follows the annual appropriations bills that fund federal departments, from the
      President’s budget request to enactment. A scheduled job collects official data, and the site
      reads it from our own database.
      <template v-if="meta">Last update: {{ formatTimestamp(meta.last_updated) }}.</template>
    </p>

    <h2>Sources</h2>
    <ul>
      <li>
        <strong>Congress.gov API</strong> (Library of Congress): bills, actions, votes, text
        versions and public laws.
      </li>
      <li>
        <strong>GovInfo</strong> (Government Publishing Office): the text of each bill version,
        which is where account-level dollar amounts come from.
      </li>
      <li>
        <strong>OMB Public Budget Database</strong>: the President’s request, by agency and account.
      </li>
      <li>
        <strong>House and Senate Appropriations Committees</strong>: subcommittee markup dates.
      </li>
    </ul>

    <h2>Known gaps</h2>
    <ul>
      <li>
        Dollar amounts are read from the legal text of each bill. Some provisions (transfers,
        rescissions, “of which” amounts) are hard to read automatically. Figures the parser wasn’t
        sure about are marked with a question mark.
      </li>
      <li>
        Bill text has no account codes, so matching a bill’s accounts to the President’s request
        relies on names and a hand-kept list of matches.
      </li>
      <li>
        A department can be funded by more than one bill. For example, the Forest Service is part of
        the Department of Agriculture but is funded in the Interior bill.
      </li>
      <li>
        Continuing resolutions fund programs at the prior year’s rate rather than listing amounts,
        so they appear as a status, not as figures.
      </li>
      <li>Subcommittee markups aren’t in Congress.gov’s data and are entered by hand.</li>
    </ul>
  </article>
</template>

<style scoped>
.prose {
  max-width: 44rem;
  line-height: 1.6;
}
.prose li {
  margin-bottom: 0.5rem;
}
</style>
