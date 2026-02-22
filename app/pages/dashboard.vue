<script setup lang="ts">
// import type { DropdownMenuItem } from '@nuxt/ui'

definePageMeta({
  layout: 'dashboard'
})

const { isNotificationsSlideoverOpen, pageTitle } = useDashboard()

// const items = [[{
//   label: 'New mail',
//   icon: 'i-lucide-send',
//   to: '/inbox'
// }, {
//   label: 'New customer',
//   icon: 'i-lucide-user-plus',
//   to: '/customers'
// }]] satisfies DropdownMenuItem[][]
</script>

<template>
  <UDashboardPanel id="home">
    <template #header>
      <UDashboardNavbar
        :title="pageTitle"
        :ui="{ right: 'gap-3' }"
      >
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <UTooltip
            text="Notifications"
            :shortcuts="['N']"
          >
            <UButton
              color="neutral"
              variant="ghost"
              square
              @click="isNotificationsSlideoverOpen = true"
            >
              <UChip
                color="error"
                inset
              >
                <UIcon
                  name="i-lucide-bell"
                  class="size-5 shrink-0"
                />
              </UChip>
            </UButton>
          </UTooltip>

          <!-- Button to add some content -->
          <!-- <UDropdownMenu :items="items">
                        <UButton icon="i-lucide-plus" size="md" class="rounded-full" />
                    </UDropdownMenu> -->
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <NuxtPage />
    </template>
  </UDashboardPanel>
</template>
