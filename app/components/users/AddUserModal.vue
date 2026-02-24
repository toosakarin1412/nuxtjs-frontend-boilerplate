<template>
  <UModal v-model:open="isOpen" title="Add New User">
    <template #body>
      <div class="space-y-4">
        <UFormField label="Name">
          <UInput v-model="state.name" placeholder="Full name" class="w-full" />
        </UFormField>
        <UFormField label="Email">
          <UInput v-model="state.email" type="email" placeholder="email@example.com" class="w-full" />
        </UFormField>
        <UFormField label="Password">
          <UInput v-model="state.password" type="password" placeholder="Password" class="w-full" />
        </UFormField>
        <UFormField label="Role">
          <USelect v-model="state.role" :items="roleOptions" :loading="loadingRoles" class="w-full" />
        </UFormField>
      </div>
    </template>
    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Cancel" @click="isOpen = false" />
        <UButton label="Add User" @click="onSubmit" />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { useRoleApi } from '~/composables/api/useRoleApi'

defineOptions({ inheritAttrs: false })

const isOpen = defineModel<boolean>('open')

const emit = defineEmits<{
  add: [user: { name: string, email: string, password: string, role?: string }]
}>()

const { fetchRoles } = useRoleApi()

const roleOptions = ref<{ label: string, value: string }[]>([])
const loadingRoles = ref(false)

onMounted(async () => {
  try {
    loadingRoles.value = true
    const response = await fetchRoles()
    roleOptions.value = (response.data || []).map(r => ({ label: r.name, value: r.name }))
    if (roleOptions.value.length > 0) {
      state.value.role = roleOptions.value[0]?.value
    }
  } catch (error) {
    console.error('Failed to fetch roles', error)
  } finally {
    loadingRoles.value = false
  }
})

const state = ref({
  name: '',
  email: '',
  password: '',
  role: undefined as string | undefined
})

function onSubmit() {
  emit('add', { ...state.value } as any)
  state.value = {
    name: '',
    email: '',
    password: '',
    role: roleOptions.value[0]?.value
  }
  isOpen.value = false
}
</script>
