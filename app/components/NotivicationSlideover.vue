<script setup lang="ts">
import { formatTimeAgo, notNullish } from '@vueuse/core'
import type { Notification } from '@/types'

const { isNotificationsSlideoverOpen } = useDashboard()

// TODO: Implement this to get the Notification
// const { data: notifications } = await useFetch<Notification[]>('')
const notifications = ref<Notification[]>([
    // {
    //     id: 1,
    //     unread: true,
    //     sender: {
    //         id: 1,
    //         name: 'Jordan Brown',
    //         email: 'jordan.brown@example.com',
    //         avatar: {
    //             src: 'https://i.pravatar.cc/128?u=1'
    //         },
    //         status: 'subscribed',
    //         location: 'New York, USA'
    //     },
    //     body: 'Sent you a message.',
    //     date: new Date().toISOString()
    // },
    // {
    //     id: 2,
    //     unread: false,
    //     sender: {
    //         id: 2,
    //         name: 'Lindsay Walton',
    //         email: 'lindsay.walton@example.com',
    //         avatar: {
    //             src: 'https://i.pravatar.cc/128?u=2'
    //         },
    //         status: 'subscribed',
    //         location: 'London, UK'
    //     },
    //     body: 'Invited you to a project.',
    //     date: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
    // }
])

</script>

<template>
    <USlideover v-model:open="isNotificationsSlideoverOpen" title="Notifications">
        <template #body>
            <div v-if="notifications.length == 0" class="w-full h-full flex flex-col justify-center items-center">
                <div>
                    <UIcon name="i-lucide-bell" size="36" />
                </div>
                <div>
                    <p>Nothing to see here!</p>
                </div>
            </div>
            <NuxtLink v-for="notification in notifications" :key="notification.id" :to="`/inbox?id=${notification.id}`"
                class="px-3 py-2.5 rounded-md hover:bg-elevated/50 flex items-center gap-3 relative -mx-3 first:-mt-3 last:-mb-3">
                <UChip color="error" :show="!!notification.unread" inset>
                    <UAvatar v-bind="notification.sender.avatar" :alt="notification.sender.name" size="md" />
                </UChip>

                <div class="text-sm flex-1">
                    <p class="flex items-center justify-between">
                        <span class="text-highlighted font-medium">{{ notification.sender.name }}</span>

                        <time :datetime="notification.date" class="text-muted text-xs"
                            v-text="formatTimeAgo(new Date(notification.date))" />
                    </p>

                    <p class="text-dimmed">
                        {{ notification.body }}
                    </p>
                </div>
            </NuxtLink>
        </template>
    </USlideover>
</template>