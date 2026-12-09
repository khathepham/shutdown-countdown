<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <AppHeader />
  <main class="main">
    <RouterView />
  </main>
  <footer class="footer">
    Data from Congress.gov, GovInfo and the Office of Management and Budget.
  </footer>
</template>

<style scoped>
.main {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 1.5rem 1.25rem 3rem;
}
.footer {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 1.5rem 1.25rem;
  border-top: 1px solid var(--border);
  font-size: 0.85rem;
  color: var(--text-muted);
}
</style>
