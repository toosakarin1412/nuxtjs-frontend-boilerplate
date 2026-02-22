<template>
  <div class="p-6 space-y-4">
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
      <UButton
        icon="i-lucide-user-plus"
        label="Add User"
        @click="isAddUserOpen = true"
      />
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Search users..."
        class="flex-1"
      />
      <USelect
        v-model="roleFilter"
        :items="roleOptions"
        placeholder="All statuses"
        class="w-full sm:w-44"
      />
    </div>

    <!-- Table -->
    <UTable
      :data="(filteredUsers as User[])"
      :columns="columns"
      :loading="false"
      :ui="{ th: 'capitalize' }"
      class="border border-default rounded-xl overflow-hidden"
    >
      <template #name-cell="{ row }">
        <div class="flex items-center gap-3">
          <UAvatar
            :src="row.original.avatar?.src"
            :alt="row.original.name"
            size="sm"
          />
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
          {{ row.original.role }}
        </UBadge>
      </template>

      <template #actions-cell="{ row }">
        <UDropdownMenu :items="rowActions(row.original)">
          <UButton
            icon="i-lucide-ellipsis"
            color="neutral"
            variant="outline"
            size="sm"
            square
          />
        </UDropdownMenu>
      </template>
    </UTable>

    <!-- Add User Modal -->
    <UsersAddUserModal
      v-model:open="isAddUserOpen"
      @add="handleAddUser"
    />
  </div>
</template>

<script setup lang="ts">
import type { User, UserStatus, UserRoles } from '@/types'

const { pageTitle } = useDashboard()
pageTitle.value = 'User List'

const search = ref('')
const roleFilter = ref<UserRoles | 'all'>('all')
const isAddUserOpen = ref(false)

const roleOptions = [
  { label: 'All', value: 'all' },
  { label: 'Superadmin', value: 'superadmin' }
]

const users = ref<User[]>([
  { user_id: 1, name: 'Jordan Brown', email: 'jordan.brown@example.com', avatar: { src: 'https://i.pravatar.cc/128?u=1' }, role: 'superadmin' }
])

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
    const matchStatus = roleFilter.value === 'all' || roleFilter.value === u.role
    return matchSearch && matchStatus
  }) as User[]
})

function rowActions(user: User) {
  return [[
    { label: 'Edit', icon: 'i-lucide-pencil', onSelect: () => { } },
    { label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => deleteUser(user.user_id!) }
  ]]
}

function handleAddUser(user: { name: string, email: string, location: string, status: UserStatus }) {
  // TODO: Add User Logic
  console.log('New User:', user)
}

function deleteUser(id: number) {
  // TODO: Delete User
  console.log('Delete User', id)
}
</script>
