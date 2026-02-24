<template>
    <div class="px-6 space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
                <UButton icon="i-lucide-arrow-left" size="sm" color="neutral" variant="ghost"
                    to="/dashboard/settings/roles" title="Back to Roles" />
                <div>
                    <h2 class="text-xl font-semibold text-highlighted">
                        {{ roleData?.name || 'Loading...' }}
                    </h2>
                    <p class="text-muted text-sm mt-0.5">
                        {{ roleData?.description || 'Loading role details...' }}
                    </p>
                </div>
            </div>
        </div>

        <!-- Statistics Cards -->
        <div v-if="!loading" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <UCard>
                <div class="flex items-center gap-4">
                    <div class="p-3 bg-primary/10 rounded-lg text-primary">
                        <UIcon name="i-lucide-users" class="w-6 h-6" />
                    </div>
                    <div>
                        <p class="text-sm font-medium text-muted">Total Users</p>
                        <h3 class="text-2xl font-bold text-highlighted mt-1">{{ roleData?.totalUsers || 0 }}</h3>
                    </div>
                </div>
            </UCard>
            <UCard>
                <div class="flex items-center gap-4">
                    <div class="p-3 bg-secondary/10 rounded-lg text-secondary">
                        <UIcon name="i-lucide-shield-check" class="w-6 h-6" />
                    </div>
                    <div>
                        <p class="text-sm font-medium text-muted">Total Permissions</p>
                        <h3 class="text-2xl font-bold text-highlighted mt-1">{{ totalPermissions }}</h3>
                    </div>
                </div>
            </UCard>
            <UCard>
                <div class="flex items-center gap-4">
                    <div class="p-3 bg-stone-500/10 rounded-lg text-stone-500">
                        <UIcon name="i-lucide-layers" class="w-6 h-6" />
                    </div>
                    <div>
                        <p class="text-sm font-medium text-muted">Permission Categories</p>
                        <h3 class="text-2xl font-bold text-highlighted mt-1">{{ totalCategories }}</h3>
                    </div>
                </div>
            </UCard>
        </div>

        <!-- Grouped Tables Title -->
        <div v-if="!loading" class="mt-8">
            <h3 class="text-lg font-medium text-highlighted border-b border-default pb-2">
                Assigned Permissions List
            </h3>
        </div>

        <!-- Filters -->
        <div v-if="!loading" class="flex flex-col sm:flex-row gap-3 mt-4">
            <UInput v-model="search" icon="i-lucide-search" placeholder="Search permissions..." class="flex-1" />
            <UButton icon="i-lucide-plus" label="Add Permission" color="primary" @click="openAddPermissionModal" />
        </div>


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
                        <UTable :data="item.permissions" :columns="columns"
                            :ui="{ th: 'capitalize', root: 'border-none' }">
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
                                    <UButton icon="i-lucide-trash" size="sm" color="error" variant="ghost"
                                        title="Delete Permission" @click="openDeleteModal(row.original)" />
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

        <!-- Add Permission Modal -->
        <RolesAddPermissionModal v-model:open="isAddPermissionModalOpen" :role="roleData" @success="fetchInitialData" />

        <!-- Delete Confirmation Modal -->
        <UModal v-model:open="isDeleteModalOpen">
            <template #content>
                <div class="p-6 text-center space-y-4">
                    <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10">
                        <UIcon name="i-lucide-alert-triangle" class="h-6 w-6 text-error" />
                    </div>
                    <div>
                        <h3 class="text-lg font-semibold text-highlighted">Remove Permission</h3>
                        <p class="text-sm text-muted mt-2">
                            Are you sure you want to remove the permission <span
                                class="font-semibold text-highlighted">{{ permissionToDelete?.name }}</span> from this
                            role? This action cannot be undone.
                        </p>
                    </div>
                    <div class="flex justify-center gap-3 mt-6">
                        <UButton label="Cancel" color="neutral" variant="ghost" @click="closeDeleteModal" />
                        <UButton label="Remove" color="error"
                            :loading="isRemovingPermission[permissionToDelete?.id || 0]"
                            @click="confirmDeletePermission" />
                    </div>
                </div>
            </template>
        </UModal>
    </div>
</template>

<script setup lang="ts">
import type { Permission } from '@/types'
import { useRoleApi } from '~/composables/api/useRoleApi'

const route = useRoute()
const roleId = route.params.id as string

const { pageTitle } = useDashboard()
pageTitle.value = 'Role Details'

const { fetchRole } = useRoleApi()

// Define the role data type including permissions
interface RoleWithPermissions {
    id: number
    name: string
    description: string
    permissions?: Permission[]
}

const roleData = ref<RoleWithPermissions | null>(null)
const permissions = ref<Permission[]>([])

const search = ref('')
const loading = ref(true)

const isAddPermissionModalOpen = ref(false)

const columns = [
    { id: 'name', header: 'Name', accessorKey: 'name' },
    { id: 'description', header: 'Description', accessorKey: 'description' },
    { id: 'actions', header: 'Actions', meta: { class: { th: 'text-right' } } }
]

const fetchInitialData = async () => {
    try {
        loading.value = true
        const response = await fetchRole(roleId)
        // Cast the role data which includes the permissions array
        roleData.value = response.data as unknown as RoleWithPermissions
        permissions.value = roleData.value?.permissions || []
    } catch (error) {
        console.error('Failed to fetch role details', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchInitialData()
})

const filteredPermissions = computed(() => {
    if (!search.value) return permissions.value

    const searchLower = search.value.toLowerCase()
    return permissions.value.filter(p =>
        p.name.toLowerCase().includes(searchLower)
        || p.description.toLowerCase().includes(searchLower)
    )
})

const totalPermissions = computed(() => permissions.value.length)

const totalCategories = computed(() => {
    const categories = new Set(permissions.value.map(p => p.name.includes('.') ? (p.name.split('.')[0] || 'general') : 'general'))
    return categories.size
})

const accordionItems = computed(() => {
    const groups: Record<string, Permission[]> = {}

    // Sort the filtered permissions by name before grouping
    const sorted = [...filteredPermissions.value].sort((a, b) => a.name.localeCompare(b.name))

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

const openAddPermissionModal = () => {
    isAddPermissionModalOpen.value = true
}

const { removePermissionsFromRole } = useRoleApi()
const isRemovingPermission = ref<Record<number, boolean>>({})
const toast = useToast()

const isDeleteModalOpen = ref(false)
const permissionToDelete = ref<Permission | null>(null)

const openDeleteModal = (permission: Permission) => {
    permissionToDelete.value = permission
    isDeleteModalOpen.value = true
}

const closeDeleteModal = () => {
    isDeleteModalOpen.value = false
    permissionToDelete.value = null
}

const confirmDeletePermission = async () => {
    if (!roleData.value || !permissionToDelete.value) return

    const permissionId = permissionToDelete.value.id

    try {
        isRemovingPermission.value[permissionId] = true

        const response = await removePermissionsFromRole(roleData.value.id, [permissionId])

        if (response.error) {
            toast.add({
                title: 'Error',
                description: response.message || 'Failed to remove permission',
                color: 'error'
            })
            return
        }

        toast.add({
            title: 'Success',
            description: 'Permission removed successfully',
            color: 'success'
        })

        closeDeleteModal()
        await fetchInitialData()
    } catch (error) {
        console.error('Error removing permission', error)
        toast.add({
            title: 'Error',
            description: 'Failed to remove permission from role',
            color: 'error'
        })
    } finally {
        isRemovingPermission.value[permissionId] = false
    }
}
</script>
