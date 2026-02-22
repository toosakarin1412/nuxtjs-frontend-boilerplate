<template>
  <div class="p-6">
    <h1 class="text-2xl font-semibold text-highlighted">
      Welcome back!
    </h1>
    <p class="text-muted mt-1">
      Here's what's happening with your projects today.
    </p>
  </div>
</template>

<script setup lang="ts">
const { pageTitle } = useDashboard()
pageTitle.value = 'Home'
</script>
