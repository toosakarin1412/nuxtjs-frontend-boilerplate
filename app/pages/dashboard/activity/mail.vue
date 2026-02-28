<template>
  <div class="px-6 space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold text-highlighted">
          Mail Logs
        </h2>
        <p class="text-muted text-sm mt-0.5">
          View the status of outgoing emails.
        </p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3">
      <UInput 
        v-model="searchInput" 
        icon="i-lucide-search" 
        placeholder="Search recipient or subject..." 
        class="flex-1" 
      />
      <div class="flex items-center gap-2">
        <span class="text-sm text-muted">Status:</span>
        <USelectMenu 
          v-model="statusFilter" 
          :items="statusOptions"
          class="w-32" 
          placeholder="All"
        />
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm text-muted">Items per page:</span>
        <USelectMenu 
          v-model="limit" 
          :items="limitOptions" 
          class="w-24" 
        />
      </div>
    </div>

    <!-- Table -->
    <UTable 
      :data="mailStatuses" 
      :columns="columns" 
      :loading="loading" 
      :ui="{ th: 'capitalize' }"
      class="border border-default rounded-xl overflow-x-auto"
    >
      <template #recipient-cell="{ row }">
        <div class="flex flex-col">
          <p class="font-medium text-highlighted text-sm">
            {{ row.original.recipient }}
          </p>
        </div>
      </template>

      <template #subject-cell="{ row }">
        <p class="text-sm">
          {{ row.original.subject }}
        </p>
      </template>
      
      <template #status-cell="{ row }">
        <UBadge 
          :color="getStatusColor(row.original.status)"
          variant="subtle"
          class="capitalize"
        >
          {{ row.original.status }}
        </UBadge>
      </template>

      <template #created_at-cell="{ row }">
        <p class="text-muted text-sm whitespace-nowrap">
          {{ formatDate(row.original.created_at) }}
        </p>
      </template>
    </UTable>

    <!-- Pagination -->
    <div class="flex justify-between items-center mt-4">
      <div class="text-sm text-muted">
        Showing {{ totalItems > 0 ? (page - 1) * limit + 1 : 0 }} to {{ Math.min(page * limit, totalItems) }} of {{ totalItems }} entries
      </div>
      <UPagination 
        v-model="page" 
        :total="totalItems"
        :page-count="limit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useMailApi } from '~/composables/api/useMailApi'
import type { MailStatus, MailQueueStatus } from '~/types'

definePageMeta({
  middleware: 'permission',
  permission: ['mail.read']
})

const { pageTitle } = useDashboard()
pageTitle.value = 'Mail Logs'

const { fetchMailStatuses } = useMailApi()

// Data State
const mailStatuses = ref<MailStatus[]>([])
const loading = ref(true)
const totalItems = ref(0)

// Filters State
const page = ref(1)
const limit = ref(10)
const searchInput = ref('')
const searchDebounced = ref('')
let searchTimeout: any = null

const statusFilter = ref<any>(undefined)

const limitOptions = [10, 20, 50, 100]
const statusOptions = [
  { label: 'All', value: undefined },
  { label: 'Pending', value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Sent', value: 'sent' },
  { label: 'Failed', value: 'failed' }
]

const columns = [
  { id: 'recipient', header: 'Recipient', accessorKey: 'recipient' },
  { id: 'subject', header: 'Subject', accessorKey: 'subject' },
  { id: 'status', header: 'Status', accessorKey: 'status' },
  { id: 'created_at', header: 'Created', accessorKey: 'created_at' }
]

const loadData = async () => {
  try {
    loading.value = true
    
    // USelectMenu returns the whole object, e.g. { label: 'All', value: undefined }
    // We only want to send the status if the value is defined.
    let statusVal = undefined
    if (statusFilter.value && typeof statusFilter.value === 'object') {
      statusVal = statusFilter.value.value
    } else if (statusFilter.value) {
      statusVal = statusFilter.value
    }

    const response = await fetchMailStatuses({
      page: page.value,
      limit: limit.value,
      search: searchDebounced.value || undefined,
      status: statusVal || undefined
    })
    
    mailStatuses.value = response?.data?.data || []
    totalItems.value = response?.data?.meta?.total || 0
  } catch (error) {
    console.error('Failed to fetch mail logs', error)
  } finally {
    loading.value = false
  }
}

// Watchers
watch(searchInput, (newValue) => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    searchDebounced.value = newValue
  }, 500)
})

watch([limit, searchDebounced, statusFilter], () => {
  if (page.value !== 1) {
    page.value = 1
  } else {
    loadData()
  }
}, { deep: true })

watch(page, () => {
  loadData()
})

onMounted(() => {
  loadData()
})

const getStatusColor = (status: MailQueueStatus) => {
  switch (status) {
    case 'sent': return 'success'
    case 'failed': return 'error'
    case 'processing': return 'info'
    case 'pending': return 'warning'
    default: return 'neutral'
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString()
}
</script>