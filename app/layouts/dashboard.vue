<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const open = ref(false)

const { hasPermission } = useAuth()

const links = computed<NavigationMenuItem[][]>(() => [[{
  label: 'Home',
  icon: 'i-lucide-house',
  to: '/dashboard',
  exact: true,
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Activity Logs',
  to: '/dashboard/settings',
  icon: 'i-lucide-activity',
  defaultOpen: true,
  type: 'trigger',
  children: [{
    label: 'Mail Logs',
    to: '/dashboard/activity/mail',
    exact: true,
    icon: 'i-lucide-mail',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Audit Logs',
    to: '/dashboard/activity/audit',
    exact: true,
    icon: 'i-lucide-history',
    onSelect: () => {
      open.value = false
    }
  }]
}, {
  label: 'Settings',
  to: '/dashboard/settings',
  icon: 'i-lucide-settings',
  defaultOpen: true,
  type: 'trigger',
  children: [{
    label: 'General',
    to: '/dashboard/settings',
    exact: true,
    icon: 'i-lucide-tv-minimal',
    onSelect: () => {
      open.value = false
    }
  },
  ...(hasPermission('users.read') ? [{
    label: 'Users',
    to: '/dashboard/settings/users',
    icon: 'i-lucide-users-round',
    onSelect: () => {
      open.value = false
    }
  }] : []),
  ...(hasPermission('roles.read') ? [{
    label: 'Roles',
    to: '/dashboard/settings/roles',
    icon: 'i-lucide-user-lock',
    onSelect: () => {
      open.value = false
    }
  }] : []),
  ...(hasPermission('permissions.read') ? [{
    label: 'Permission',
    to: '/dashboard/settings/permission',
    icon: 'i-lucide-key-round',
    onSelect: () => {
      open.value = false
    }
  }] : [])]
}], [{
  label: 'Help Center',
  icon: 'i-lucide-info',
  to: 'https://github.com/nuxt-ui-templates/dashboard',
  target: '_blank'
}]])

// onMounted(async () => {
//     const cookie = useCookie('cookie-consent')
//     if (cookie.value === 'accepted') {
//         return
//     }

//     toast.add({
//         title: 'We use first-party cookies to enhance your experience on our website.',
//         duration: 0,
//         close: false,
//         actions: [{
//             label: 'Accept',
//             color: 'neutral',
//             variant: 'outline',
//             onClick: () => {
//                 cookie.value = 'accepted'
//             }
//         }, {
//             label: 'Opt out',
//             color: 'neutral',
//             variant: 'ghost'
//         }]
//     })
// })
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar id="default" v-model:open="open" collapsible resizable
      :ui="{ footer: 'lg:border-t lg:border-default' }">
      <template #header="{ collapsed }">
        <!-- <TeamsMenu :collapsed="collapsed" /> -->
        <AppLogo v-if="!collapsed" />
        <AppLogoMinimize v-else />
      </template>

      <template #default="{ collapsed }">
        <!-- <UDashboardSearchButton :collapsed="collapsed" class="bg-transparent ring-default" /> -->

        <UNavigationMenu :collapsed="collapsed" :items="links[0]" orientation="vertical" tooltip popover />

        <UNavigationMenu :collapsed="collapsed" :items="links[1]" orientation="vertical" tooltip class="mt-auto" />
      </template>

      <template #footer="{ collapsed }">
        <UserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <!-- <UDashboardSearch :groups="groups" /> -->

    <slot />

    <NotivicationSlideover />
  </UDashboardGroup>
</template>
