<template>
  <UModal
    v-model:open="isOpen"
    title="Add New User"
  >
    <template #body>
      <div class="space-y-4">
        <UFormField label="Name">
          <UInput
            v-model="state.name"
            placeholder="Full name"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Email">
          <UInput
            v-model="state.email"
            type="email"
            placeholder="email@example.com"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Location">
          <UInput
            v-model="state.location"
            placeholder="City, Country"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Status">
          <USelect
            v-model="state.status"
            :items="statusOptions"
            class="w-full"
          />
        </UFormField>
      </div>
    </template>
    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton
          color="neutral"
          variant="ghost"
          label="Cancel"
          @click="isOpen = false"
        />
        <UButton
          label="Add User"
          @click="onSubmit"
        />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import type { UserStatus } from '@/types'

const isOpen = defineModel<boolean>('open')

const emit = defineEmits<{
  add: [user: { name: string, email: string, location: string, status: UserStatus }]
}>()

const statusOptions = [
  { label: 'Subscribed', value: 'subscribed' },
  { label: 'Unsubscribed', value: 'unsubscribed' },
  { label: 'Bounced', value: 'bounced' }
]

const state = ref({
  name: '',
  email: '',
  location: '',
  status: 'subscribed' as UserStatus
})

function onSubmit() {
  emit('add', { ...state.value })
  state.value = {
    name: '',
    email: '',
    location: '',
    status: 'subscribed' as UserStatus
  }
  isOpen.value = false
}
</script>
