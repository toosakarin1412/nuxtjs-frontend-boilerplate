<template>
    <div class="p-6 space-y-6">
        <div>
            <h2 class="text-xl font-semibold text-highlighted">General Settings</h2>
            <p class="text-muted text-sm mt-1">Manage your application configuration and access control.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <NuxtLink v-for="(card, index) in cards" :key="index" :to="card.to"
                class="group flex flex-col gap-4 p-5 rounded-xl border border-default bg-elevated/30 hover:bg-elevated hover:border-primary/50 hover:shadow-lg transition-all duration-200 cursor-pointer">
                <div class="flex items-center gap-3">
                    <div
                        class="flex items-center justify-center size-10 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-200">
                        <UIcon :name="card.icon" class="size-5" />
                    </div>
                    <h3 class="font-semibold text-highlighted text-base">{{ card.title }}</h3>
                </div>
                <p class="text-muted text-sm leading-relaxed">{{ card.description }}</p>
                <div class="flex items-center gap-1 text-primary text-sm font-medium mt-auto">
                    <span>Manage</span>
                    <UIcon name="i-lucide-arrow-right"
                        class="size-4 group-hover:translate-x-1 transition-transform duration-200" />
                </div>
            </NuxtLink>
        </div>
    </div>
</template>

<script setup lang="ts">
const { pageTitle } = useDashboard()
pageTitle.value = 'General Settings'

const cards = ref([
    {
        title: 'Users',
        description: 'Manage system users, invite new members, and control their access levels.',
        icon: 'i-lucide-users-round',
        to: '/dashboard/settings/users'
    },
    {
        title: 'Roles',
        description: 'Define roles and group permissions to streamline access management.',
        icon: 'i-lucide-user-key',
        to: '/dashboard/settings/roles'
    },
    {
        title: 'Permission',
        description: 'Configure granular permissions and assign them to specific roles.',
        icon: 'i-lucide-key-round',
        to: '/dashboard/settings/permission'
    }
])
</script>