<template>
    <div class="px-6 space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between">
            <div>
                <h2 class="text-xl font-semibold text-highlighted">
                    Roles
                </h2>
                <p class="text-muted text-sm mt-0.5">
                    Manage system roles and their permissions.
                </p>
            </div>
            <UButton icon="i-lucide-plus" label="Add Role" color="primary" @click="isAddModalOpen = true" />
        </div>

        <!-- Filters -->
        <div class="flex flex-col sm:flex-row gap-3">
            <UInput v-model="search" icon="i-lucide-search" placeholder="Search roles..." class="flex-1" />
            <div class="flex items-center gap-2">
                <span class="text-sm text-muted">Items per page:</span>
                <USelectMenu v-model="pageCount" :items="pageCountOptions" class="w-24" />
            </div>
        </div>

        <!-- Table -->
        <UTable :data="paginatedRoles" :columns="columns" :loading="loading" :ui="{ th: 'capitalize' }"
            class="border border-default rounded-xl overflow-x-auto">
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
                <div class="flex items-center justify-end gap-2">
                    <UButton icon="i-lucide-key-round" size="sm" color="primary" variant="ghost" title="See Permission"
                        @click="viewPermissions(row.original)" />
                    <UButton icon="i-lucide-trash" size="sm" color="error" variant="ghost" title="Delete Role" />
                </div>
            </template>
        </UTable>

        <!-- Pagination -->
        <div class="flex justify-between items-center mt-4">
            <div class="text-sm text-muted">
                Showing {{ filteredRoles.length ? (page - 1) * pageCount + 1 : 0 }} to {{ Math.min(page * pageCount,
                    filteredRoles.length) }} of {{ filteredRoles.length }} entries
            </div>
            <UPagination v-model:page="page" :items-per-page="pageCount" :total="filteredRoles.length" />
        </div>

        <!-- Modals -->
        <RolesAddRoleModal v-model:open="isAddModalOpen" @success="fetchInitialData" />
    </div>
</template>

<script setup lang="ts">
import type { Role } from '@/types'
import { useRoleApi } from '~/composables/api/useRoleApi'

const { pageTitle } = useDashboard()
pageTitle.value = 'Roles List'

const { fetchRoles } = useRoleApi()

const search = ref('')
const loading = ref(true)
const page = ref(1)
const pageCount = ref(10)
const pageCountOptions = [10, 20, 50, 100]

const isAddModalOpen = ref(false)

const columns = [
    { id: 'id', header: 'ID', accessorKey: 'id' },
    { id: 'name', header: 'Name', accessorKey: 'name' },
    { id: 'description', header: 'Description', accessorKey: 'description' },
    { id: 'actions', header: 'Actions', meta: { class: { th: 'text-right' } } }
]

const roles = ref<Role[]>([])

const fetchInitialData = async () => {
    try {
        loading.value = true
        const response = await fetchRoles()
        roles.value = response.data || []
    } catch (error) {
        console.error('Failed to fetch roles', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchInitialData()
})

const filteredRoles = computed(() => {
    if (!search.value) return roles.value

    const searchLower = search.value.toLowerCase()
    return roles.value.filter(r =>
        r.name.toLowerCase().includes(searchLower)
        || r.description.toLowerCase().includes(searchLower)
    )
})

const paginatedRoles = computed(() => {
    const start = (page.value - 1) * pageCount.value
    const end = page.value * pageCount.value
    return filteredRoles.value.slice(start, end)
})

watch([search, pageCount], () => {
    page.value = 1
})

const viewPermissions = (role: Role) => {
    navigateTo(`/dashboard/settings/roles/${role.id}`)
}
</script>
