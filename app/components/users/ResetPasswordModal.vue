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
                        <UInput v-model="newPassword" :type="showPassword ? 'text' : 'password'" placeholder="Enter new password" icon="i-lucide-lock"
                            required class="w-full" :ui="{ trailing: 'pointer-events-auto' }">
                            <template #trailing>
                                <UButton
                                    color="neutral"
                                    variant="link"
                                    size="sm"
                                    :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                    aria-label="Toggle password visibility"
                                    :padded="false"
                                    @click="showPassword = !showPassword"
                                />
                            </template>
                        </UInput>
                    </UFormField>

                    <UFormField label="Confirm Password" :error="passwordMismatch ? 'Passwords do not match' : undefined">
                        <UInput v-model="confirmPassword" type="password" placeholder="Confirm new password" icon="i-lucide-lock"
                            required class="w-full">
                        </UInput>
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
import { ref, computed, watch } from 'vue'

const isOpen = defineModel<boolean>('open', { required: true })

const props = defineProps<{
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: 'save', password: string): void
}>()

const newPassword = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)

const passwordMismatch = computed(() => {
    return confirmPassword.value.length > 0 && newPassword.value !== confirmPassword.value
})

const saveNewPassword = () => {
    if (newPassword.value !== confirmPassword.value) return
    emit('save', newPassword.value)
    // Clear the inputs after emitting
    newPassword.value = ''
    confirmPassword.value = ''
}

// Map the prop loading state locally so it can be used in the template
const isResettingPassword = computed(() => props.loading)

watch(isOpen, (newVal) => {
    if (!newVal) {
        newPassword.value = '' // Reset when modal closes
        confirmPassword.value = ''
        showPassword.value = false
    }
})
</script>
