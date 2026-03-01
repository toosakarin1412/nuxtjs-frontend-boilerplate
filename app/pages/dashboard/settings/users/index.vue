<template>
    <div class="px-6 space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between">
            <div>
                <h2 class="text-xl font-semibold text-highlighted">
                    Users
                </h2>
                <p class="text-muted text-sm mt-0.5">
                    Manage system users and their access.
                </p>
            </div>
            <div class="flex items-center gap-2">
                <UButton icon="i-lucide-refresh-cw" :loading="loading" color="neutral" variant="outline"
                    @click="loadUsers" />
                <UButton icon="i-lucide-user-plus" label="Add User" @click="isAddUserOpen = true" />
            </div>
        </div>

        <!-- Filters -->
        <div class="flex flex-col sm:flex-row gap-3">
            <UInput v-model="search" icon="i-lucide-search" placeholder="Search users..." class="flex-1"
                autocomplete="off" />
            <USelect v-model="roleFilter" :items="roleOptions" placeholder="All statuses" class="w-full sm:w-44" />
        </div>

        <!-- Table -->
        <UTable :data="(filteredUsers as User[])" :columns="columns" :loading="false" :ui="{ th: 'capitalize' }"
            class="border border-default rounded-xl overflow-hidden">
            <template #name-cell="{ row }">
                <div class="flex items-center gap-3">
                    <UAvatar :src="config.public.apiBaseUrl+'/'+row.original.avatar" :alt="row.original.name" size="sm" />
                    <div>
                        <p class="font-medium text-highlighted text-sm">
                            {{ row.original.name }}
                        </p>
                        <p class="text-muted text-xs">
                            {{ row.original.email }}
                        </p>
                    </div>
                </div>
            </template>

            <template #role-cell="{ row }">
                <UBadge class="capitalize">
                    {{ typeof row.original.role === 'object' ? row.original.role?.name : row.original.role }}
                </UBadge>
            </template>

            <template #actions-cell="{ row }">
                <UDropdownMenu :items="rowActions(row.original)">
                    <UButton icon="i-lucide-ellipsis" color="neutral" variant="outline" size="sm" square />
                </UDropdownMenu>
            </template>
        </UTable>

        <!-- Add User Modal -->
        <UsersAddUserModal v-model:open="isAddUserOpen" @add="handleAddUser" />

        <!-- Delete Confirmation Modal -->
        <UModal v-model:open="isDeleteModalOpen">
            <template #content>
                <div class="p-6 text-center space-y-4">
                    <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10">
                        <UIcon name="i-lucide-alert-triangle" class="h-6 w-6 text-error" />
                    </div>
                    <div>
                        <h3 class="text-lg font-semibold text-highlighted">Delete User</h3>
                        <p class="text-sm text-muted mt-2">
                            Are you sure you want to delete the user <span class="font-semibold text-highlighted">{{
                                users.find(u => u.user_uuid === userToDelete)?.name}}</span>? This action cannot be
                            undone.
                        </p>
                    </div>
                    <div class="flex justify-center gap-3 mt-6">
                        <UButton label="Cancel" color="neutral" variant="ghost" @click="isDeleteModalOpen = false" />
                        <UButton label="Delete" color="error" :loading="deleteLoading" @click="confirmDelete" />
                    </div>
                </div>
            </template>
        </UModal>
    </div>
</template>

<script setup lang="ts">
import type { User, UserRoles } from '@/types'
import { useUserApi } from '~/composables/api/useUserApi'

definePageMeta({
    middleware: 'permission',
    permission: ['users.read']
})

const toast = useToast()
const config = useRuntimeConfig()
const { fetchUsers, createUser, deleteUser: apiDeleteUser } = useUserApi()

const { pageTitle } = useDashboard()
pageTitle.value = 'User List'

const search = ref('')
const roleFilter = ref<UserRoles | 'all'>('all')
const isAddUserOpen = ref(false)
const isDeleteModalOpen = ref(false)
const userToDelete = ref<string | null>(null)
const deleteLoading = ref(false)

const roleOptions = [
    { label: 'All', value: 'all' },
    { label: 'Superadmin', value: 'superadmin' }
]

const users = ref<User[]>([])
const loading = ref(false)

async function loadUsers() {
    try {
        loading.value = true
        const res = await fetchUsers()
        users.value = res.data || []
    } catch (error) {
        toast.add({ title: 'Error', description: 'Failed to fetch users', color: 'error' })
    } finally {
        loading.value = false
    }
}

onMounted(loadUsers)

const columns = [
    { key: 'name', label: 'User', accessorKey: 'name' },
    { key: 'role', label: 'Roles', accessorKey: 'role' },
    { key: 'actions', label: 'Actons', accessorKey: 'actions' }
]

const filteredUsers = ref<User[]>([])

watchEffect(() => {
    filteredUsers.value = users.value.filter((u: User) => {
        const matchSearch = u.name.toLowerCase().includes(search.value.toLowerCase())
            || u.email.toLowerCase().includes(search.value.toLowerCase())
        const roleName = typeof u.role === 'object' ? u.role?.name : u.role
        const matchStatus = roleFilter.value === 'all' || roleFilter.value === roleName
        return matchSearch && matchStatus
    }) as User[]
})

function rowActions(user: User) {
    return [[
        { label: 'Edit', icon: 'i-lucide-pencil', onSelect: () => { navigateTo(`/dashboard/settings/users/${user.user_uuid}`) } },
        { label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => promptDeleteUser(user.user_uuid!) }
    ]]
}

async function handleAddUser(user: { name: string, email: string, password: string, role?: number }) {
    try {
        loading.value = true
        await createUser(user as any)
        toast.add({ title: 'Success', description: 'User added successfully', color: 'success' })
        await loadUsers()
    } catch (error: any) {
        toast.add({ title: 'Error', description: error?.response?.data?.message || 'Failed to add user', color: 'error' })
    } finally {
        loading.value = false
    }
}

function promptDeleteUser(id: string) {
    userToDelete.value = id
    isDeleteModalOpen.value = true
}

async function confirmDelete() {
    if (!userToDelete.value) return

    try {
        deleteLoading.value = true
        await apiDeleteUser(userToDelete.value)
        toast.add({ title: 'Success', description: 'User deleted successfully', color: 'success' })
        isDeleteModalOpen.value = false
        await loadUsers()
    } catch (error: any) {
        toast.add({ title: 'Error', description: error?.response?.data?.message || 'Failed to delete user', color: 'error' })
    } finally {
        deleteLoading.value = false
        userToDelete.value = null
    }
}
</script>
