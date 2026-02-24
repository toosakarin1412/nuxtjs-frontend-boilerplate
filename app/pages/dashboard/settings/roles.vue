<template>
  <NuxtPage />
</template>
<script setup lang="ts">
definePageMeta({
  middleware: 'permission',
  permission: ['roles.read']
})
</script>