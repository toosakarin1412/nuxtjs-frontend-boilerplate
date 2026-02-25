<template>
    <UModal v-model:open="isOpen" title="Reset Password">
        <template #content>
            <div class="p-6 space-y-4">
                <div class="flex items-center justify-between">
                    <h3 class="text-lg font-semibold text-highlighted">Reset Password</h3>
                    <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="sm" @click="isOpen = false" />
                </div>

                <form @submit.prevent="saveNewPassword" class="space-y-4 mt-4">
                    <UFormField label="New Password">
                        <UInput v-model="newPassword" type="password" placeholder="Enter new password" icon="i-lucide-lock"
                            required class="w-full" />
                    </UFormField>

                    <div class="flex justify-end gap-3 pt-4">
                        <UButton label="Cancel" color="neutral" variant="ghost" @click="isOpen = false" />
                        <UButton type="submit" label="Reset Password" color="primary" :loading="isResettingPassword" />
                    </div>
                </form>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const isOpen = defineModel<boolean>('open', { required: true })

const props = defineProps<{
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: 'save', password: string): void
}>()

const newPassword = ref('')

const saveNewPassword = () => {
    emit('save', newPassword.value)
    // Clear the input after emitting
    newPassword.value = ''
}

// Map the prop loading state locally so it can be used in the template
const isResettingPassword = computed(() => props.loading)

watch(isOpen, (newVal) => {
    if (!newVal) {
        newPassword.value = '' // Reset when modal closes
    }
})
</script>
