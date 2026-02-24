<template>
    <UModal :open="open" @update:open="$emit('update:open', $event)">
        <template #content>
            <div class="px-6 py-4 border-b border-default flex items-center justify-between">
                <h3 class="text-lg font-semibold text-highlighted">Add Permissions to Role</h3>
                <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="sm"
                    @click="$emit('update:open', false)" />
            </div>
            <div class="p-6">
                <p class="text-sm text-muted mb-4">Select the permissions you want to assign to this role.</p>

                <UInput v-model="searchPermission" icon="i-lucide-search" placeholder="Search unassigned permissions..."
                    class="mb-4 w-full" />

                <div class="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    <div v-if="loadingPermissions" class="text-center py-4">
                        <UIcon name="i-lucide-loader-2" class="w-6 h-6 animate-spin mx-auto text-primary" />
                    </div>
                    <div v-else-if="filteredUnassignedPermissions.length === 0"
                        class="text-center py-4 text-muted text-sm border border-default rounded-lg">
                        No unassigned permissions found.
                    </div>
                    <div v-else class="space-y-2">
                        <UCheckbox v-for="permission in filteredUnassignedPermissions" :key="permission.id"
                            :model-value="selectedPermissions.includes(permission.id)"
                            @update:model-value="(val) => handlePermissionToggle(permission.id, val)"
                            :label="permission.name" :description="permission.description" />
                    </div>
                </div>

                <div class="flex justify-end gap-3 mt-6">
                    <UButton label="Cancel" color="neutral" variant="ghost" @click="$emit('update:open', false)" />
                    <UButton label="Add Selected" color="primary" :loading="isAddingPermission"
                        :disabled="selectedPermissions.length === 0" @click="submitAddPermissions" />
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type { Permission, Role } from '@/types'
import { useRoleApi } from '~/composables/api/useRoleApi'
import { usePermissionApi } from '~/composables/api/usePermissionApi'

const props = defineProps<{
    open: boolean
    role: Role | null
}>()

const emit = defineEmits<{
    (e: 'update:open', value: boolean): void
    (e: 'success'): void
}>()

const { addPermissionsToRole } = useRoleApi()
const { fetchPermissions } = usePermissionApi()
const toast = useToast()

const availablePermissions = ref<Permission[]>([])
const loadingPermissions = ref(false)
const selectedPermissions = ref<number[]>([])
const searchPermission = ref('')
const isAddingPermission = ref(false)

const fetchAllPermissions = async () => {
    if (availablePermissions.value.length > 0) return // Already fetched

    try {
        loadingPermissions.value = true
        const response = await fetchPermissions()
        availablePermissions.value = response.data || []
    } catch (error) {
        console.error('Failed to fetch available permissions', error)
        toast.add({
            title: 'Error',
            description: 'Failed to load available permissions.',
            color: 'error'
        })
    } finally {
        loadingPermissions.value = false
    }
}

// Fetch permissions whenever the modal opens
watch(() => props.open, (isOpen) => {
    if (isOpen) {
        selectedPermissions.value = []
        searchPermission.value = ''
        fetchAllPermissions()
    }
})

const unassignedPermissions = computed(() => {
    if (!props.role?.permissions) return availablePermissions.value
    const assignedIds = new Set(props.role.permissions.map(p => p.id))
    return availablePermissions.value.filter(p => !assignedIds.has(p.id))
})

const filteredUnassignedPermissions = computed(() => {
    if (!searchPermission.value) return unassignedPermissions.value

    const searchLower = searchPermission.value.toLowerCase()
    return unassignedPermissions.value.filter(p =>
        p.name.toLowerCase().includes(searchLower)
        || p.description.toLowerCase().includes(searchLower)
    )
})

const handlePermissionToggle = (permissionId: number, checked: boolean | string) => {
    const isChecked = typeof checked === 'boolean' ? checked : checked === 'true';
    if (isChecked) {
        if (!selectedPermissions.value.includes(permissionId)) {
            selectedPermissions.value.push(permissionId)
        }
    } else {
        selectedPermissions.value = selectedPermissions.value.filter(id => id !== permissionId)
    }
}

const submitAddPermissions = async () => {
    if (selectedPermissions.value.length === 0 || !props.role) return

    try {
        isAddingPermission.value = true

        const response = await addPermissionsToRole(props.role.id, selectedPermissions.value)

        if (response.error) {
            toast.add({
                title: 'Error',
                description: response.message || 'Failed to add permissions',
                color: 'error'
            })
            return
        }

        toast.add({
            title: 'Success',
            description: 'Permissions added successfully',
            color: 'success'
        })

        emit('success')
        emit('update:open', false)
    } catch (error) {
        console.error('Error adding permissions', error)
        toast.add({
            title: 'Error',
            description: 'Failed to update role permissions',
            color: 'error'
        })
    } finally {
        isAddingPermission.value = false
    }
}
</script>