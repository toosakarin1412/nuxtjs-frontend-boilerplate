<template>
  <div class="px-6 space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold text-highlighted">
          Audit Logs
        </h2>
        <p class="text-muted text-sm mt-0.5">
          View all tracked actions and system activities.
        </p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3">
      <UInput 
        v-model="searchInput" 
        icon="i-lucide-search" 
        placeholder="Search action, entity, user email..." 
        class="flex-1" 
      />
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
      :data="auditLogs" 
      :columns="columns" 
      :loading="loading" 
      :ui="{ th: 'capitalize' }"
      class="border border-default rounded-xl overflow-x-auto"
    >
      <template #userEmail-cell="{ row }">
        <div class="flex flex-col">
          <p class="font-medium text-highlighted text-sm">
            {{ row.original.userEmail || 'System / Anonymous' }}
          </p>
        </div>
      </template>

      <template #action-cell="{ row }">
        <UBadge 
          :color="getActionColor(row.original.action)"
          variant="subtle"
          class="font-mono text-xs uppercase"
        >
          {{ row.original.action }}
        </UBadge>
      </template>

      <template #entity-cell="{ row }">
        <p class="text-sm font-medium">
          {{ row.original.entity }}
        </p>
      </template>

      <template #description-cell="{ row }">
        <p class="text-sm text-muted">
          {{ generateDescription(row.original.action, row.original.metadata, row.original.userEmail, row.original.entity) }}
        </p>
      </template>
      
      <template #ip_address-cell="{ row }">
        <p class="text-sm font-mono text-muted">
          {{ row.original.ip_address || 'N/A' }}
        </p>
      </template>

      <template #user_agent-cell="{ row }">
        <div class="text-xs text-muted" :title="row.original.user_agent">
          {{ truncateText(row.original.user_agent || 'N/A', 30) }}
        </div>
      </template>

      <template #createdAt-cell="{ row }">
        <p class="text-muted text-sm whitespace-nowrap">
          {{ formatDate(row.original.createdAt) }}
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
import { useAuditApi, type AuditLog } from '~/composables/api/useAuditApi'

definePageMeta({
  middleware: 'permission',
  permission: ['audit.read']
})

const { pageTitle } = useDashboard()
pageTitle.value = 'Audit Logs'

const { fetchAuditLogs } = useAuditApi()

// Data State
const auditLogs = ref<AuditLog[]>([])
const loading = ref(true)
const totalItems = ref(0)

// Filters State
const page = ref(1)
const limit = ref(10)
const searchInput = ref('')
const searchDebounced = ref('')
let searchTimeout: any = null

const limitOptions = [10, 20, 50, 100]

const columns = [
  { id: 'userEmail', header: 'User Email', accessorKey: 'userEmail' },
  { id: 'action', header: 'Action', accessorKey: 'action' },
  { id: 'description', header: 'Description', accessorKey: 'description' },
  { id: 'entity', header: 'Entity', accessorKey: 'entity' },
  { id: 'ip_address', header: 'IP Address', accessorKey: 'ip_address' },
  { id: 'user_agent', header: 'User Agent', accessorKey: 'user_agent' },
  { id: 'createdAt', header: 'Created', accessorKey: 'createdAt' }
]

const loadData = async () => {
  try {
    loading.value = true

    const response = await fetchAuditLogs({
      page: page.value,
      limit: limit.value,
      search: searchDebounced.value || undefined,
    })
    
    auditLogs.value = response?.data?.data || []
    totalItems.value = response?.data?.metadata?.total || 0
  } catch (error) {
    console.error('Failed to fetch audit logs', error)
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

watch([limit, searchDebounced], () => {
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

const getActionColor = (action: string) => {
  const normalizedAction = (action || '').toLowerCase()
  if (normalizedAction.includes('create')) return 'success'
  if (normalizedAction.includes('delete') || normalizedAction.includes('remove')) return 'error'
  if (normalizedAction.includes('update') || normalizedAction.includes('edit')) return 'warning'
  return 'info'
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString()
}

const truncateText = (text: string, maxLength: number) => {
  if (!text) return ''
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}

const generateDescription = (action: string, metadata: any, actorEmail: string | null, entityType: string): string => {
  const actor = actorEmail || 'System';
  const target = (entityType || 'record').toLowerCase();
  
  // Extract target details from metadata body or params
  const getTargetDetails = () => {
     if (!metadata) return '';
     const body = metadata.body || {};
     const params = metadata.params || {};
     
     const identifier = body.email || body.name || body.username || body.title || body.role;
     const targetId = params.id || params.user_uuid || params.user_id || params.uuid;

     if (identifier) return ` '${identifier}'`;
     if (targetId) return ` with ID ${targetId}`;
     return '';
  };

  const details = getTargetDetails();

  const descriptions: Record<string, string> = {
    'PASSWORD_RESET': `${actor} requested a password reset${details.replace('\'', 'for \'')}`,
    'UPDATE_AVATAR': `${actor} updated avatar for ${target}${details}`,
    'ROLE_CHANGE': `${actor} changed role for ${target}${details}`,
    'LOGIN': `${actor} logged into the system`,
  };

  if (descriptions[action]) {
    return descriptions[action];
  }

  const normalizedAction = (action || '').toLowerCase();
  if (normalizedAction.includes('create')) return `${actor} created a new ${target}${details}`;
  if (normalizedAction.includes('update') || normalizedAction.includes('edit')) return `${actor} updated ${target}${details}`;
  if (normalizedAction.includes('delete') || normalizedAction.includes('remove')) return `${actor} deleted ${target}${details}`;

  return `${actor} performed an action on ${target}${details}`;
}
</script>