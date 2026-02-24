<template>
  <UModal v-model:open="isOpen" title="Add New Role">
    <template #body>
      <div class="space-y-4">
        <UFormField label="Name" name="name" :required="true">
          <UInput v-model="state.name" placeholder="e.g. editor" class="w-full" :disabled="loading" />
        </UFormField>
        <UFormField label="Description" name="description">
          <UInput v-model="state.description" placeholder="Role description" class="w-full" :disabled="loading" />
        </UFormField>
      </div>
    </template>
    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Cancel" @click="isOpen = false" :disabled="loading" />
        <UButton label="Add Role" @click="onSubmit" :loading="loading" />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { useRoleApi, type CreateRoleDto } from '~/composables/api/useRoleApi'

defineOptions({ inheritAttrs: false })

const isOpen = defineModel<boolean>('open')
const emit = defineEmits<{ success: [] }>()

const { createRole } = useRoleApi()
const toast = useToast()

const loading = ref(false)
const state = ref<CreateRoleDto>({
  name: '',
  description: ''
})

async function onSubmit() {
  if (!state.value.name.trim()) {
    toast.add({ title: 'Error', description: 'Role name is required', color: 'error' })
    return
  }

  try {
    loading.value = true
    await createRole({
      name: state.value.name.trim().toLowerCase(),
      description: state.value.description
    })
    toast.add({ title: 'Success', description: 'Role created successfully', color: 'success' })

    // Reset state & close
    state.value = { name: '', description: '' }
    isOpen.value = false
    emit('success')
  } catch (error: any) {
    toast.add({
      title: 'Failed to create role',
      description: error?.data?.message || 'An error occurred',
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>
