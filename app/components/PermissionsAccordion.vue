<template>
    <!-- Grouped Tables using Accordion -->
    <div v-if="loading" class="text-center py-8 text-muted">
        Loading permissions...
    </div>
    <div v-else-if="accordionItems.length > 0" class="space-y-6">
        <UAccordion :items="accordionItems" multiple trailingIcon="none"
            class="border border-default rounded-xl overflow-hidden bg-background divide-y divide-default">
            <template #default="{ item, open }">
                <UButton color="neutral" variant="ghost"
                    class="w-full flex justify-between items-center px-5 rounded-none hover:bg-muted/5 transition-colors focus-visible:ring-0 !pe-5">
                    <template #leading>
                        <span class="font-semibold text-highlighted capitalize flex items-center gap-2">
                            {{ item.label }}
                            <span class="text-xs bg-muted/20 px-2 py-0.5 rounded-full text-muted font-normal">{{
                                item.count }}</span>
                        </span>
                    </template>
                    <template #trailing>
                        <UIcon name="i-lucide-chevron-right"
                            class="w-5 h-5 ms-auto transform transition-transform duration-200 text-muted"
                            :class="[open && 'rotate-90']" />
                    </template>
                </UButton>
            </template>
            <template #content="{ item }">
                <div class="px-4 py-2">
                    <UTable :data="item.permissions" :columns="columns" :ui="{ th: 'capitalize', root: 'border-none' }">
                        <template #name-cell="{ row }">
                            <p class="font-medium text-highlighted text-sm">
                                {{ row.original.name }}
                            </p>
                        </template>
                        <template #description-cell="{ row }">
                            <p class="text-muted text-sm">
                                {{ row.original.description }}
                            </p>
                        </template>
                        <template #actions-cell="{ row }">
                            <div class="flex items-center justify-end">
                                <UButton v-if="!hideActions" icon="i-lucide-trash" size="sm" color="error"
                                    variant="ghost" title="Remove Permission" @click="$emit('delete', row.original)" />
                            </div>
                        </template>
                    </UTable>
                </div>
            </template>
        </UAccordion>
    </div>
    <div v-else class="text-center py-8 text-muted border border-default rounded-xl">
        No permissions found.
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Permission } from '@/types'

const props = defineProps<{
    loading?: boolean
    permissions: Permission[]
    hideActions?: boolean
}>()

defineEmits<{
    (e: 'delete', permission: Permission): void
}>()

const columns = computed(() => {
    const cols: any[] = [
        { id: 'name', header: 'Name', accessorKey: 'name' },
        { id: 'description', header: 'Description', accessorKey: 'description' }
    ]
    if (!props.hideActions) {
        cols.push({ id: 'actions', header: 'Actions', meta: { class: { th: 'text-right' } } })
    }
    return cols
})

const accordionItems = computed(() => {
    const groups: Record<string, Permission[]> = {}

    // Sort the filtered permissions by name before grouping
    const sorted = [...(props.permissions || [])].sort((a, b) => a.name.localeCompare(b.name))

    sorted.forEach(p => {
        // extract the category from the prefix before '.'
        const category = p.name.includes('.') ? (p.name.split('.')[0] || 'general') : 'general'
        if (!groups[category]) {
            groups[category] = []
        }
        groups[category].push(p)
    })

    // Map the grouped record into an array format expected by UAccordion
    return Object.keys(groups).map(category => ({
        label: category,
        count: groups[category]?.length || 0,
        permissions: groups[category] || [],
        content: category // needed to trigger the #content slot
    }))
})
</script>
