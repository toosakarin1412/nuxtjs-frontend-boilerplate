<template>
  <div class="px-6 space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold text-highlighted">
          Permissions
        </h2>
        <p class="text-muted text-sm mt-0.5">
          View system permissions.
        </p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3">
      <UInput v-model="search" icon="i-lucide-search" placeholder="Search permissions..." class="flex-1" />
      <div class="flex items-center gap-2">
        <span class="text-sm text-muted">Items per page:</span>
        <USelectMenu v-model="pageCount" :items="pageCountOptions" class="w-24" />
      </div>
    </div>

    <!-- Table -->
    <UTable :data="paginatedPermissions" :columns="columns" :loading="loading" :ui="{ th: 'capitalize' }"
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
    </UTable>

    <!-- Pagination -->
    <div class="flex justify-between items-center mt-4">
      <div class="text-sm text-muted">
        Showing {{ filteredPermissions.length ? (page - 1) * pageCount + 1 : 0 }} to {{ Math.min(page * pageCount,
          filteredPermissions.length) }} of {{ filteredPermissions.length }} entries
      </div>
      <UPagination v-model:page="page" :items-per-page="pageCount" :total="filteredPermissions.length" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Permission } from '@/types'
import { usePermissionApi } from '~/composables/api/usePermissionApi'

definePageMeta({
  middleware: 'permission',
  permission: ['permissions.read']
})

const { pageTitle } = useDashboard()
pageTitle.value = 'Permissions List'

const { fetchPermissions } = usePermissionApi()

const search = ref('')
const loading = ref(true)
const page = ref(1)
const pageCount = ref(10)
const pageCountOptions = [10, 20, 50, 100]

const columns = [
  { id: 'id', header: 'ID', accessorKey: 'id' },
  { id: 'name', header: 'Name', accessorKey: 'name' },
  { id: 'description', header: 'Description', accessorKey: 'description' }
]

const permissions = ref<Permission[]>([])

const fetchInitialData = async () => {
  try {
    loading.value = true
    const response = await fetchPermissions()
    permissions.value = response.data || []
  } catch (error) {
    console.error('Failed to fetch permissions', error)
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

const paginatedPermissions = computed(() => {
  const start = (page.value - 1) * pageCount.value
  const end = page.value * pageCount.value
  return filteredPermissions.value.slice(start, end)
})

watch([search, pageCount], () => {
  page.value = 1
})
</script>
