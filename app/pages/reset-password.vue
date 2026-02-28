<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '#ui/types'

definePageMeta({
  layout: false
})

const router = useRouter()
const route = useRoute()
const toast = useToast()
const api = useApi()

const token = route.query.token as string

// Redirect if no token is found in the query params
onMounted(() => {
  if (!token) {
    toast.add({
      title: 'Invalid Link',
      description: 'The password reset link is invalid or missing the security token.',
      color: 'error'
    })
    router.push('/login')
  }
})

const loading = ref(false)

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
})

type Schema = z.output<typeof schema>

const state = reactive({
  password: '',
  confirmPassword: ''
})

const showPassword = ref(false)
const showConfirmPassword = ref(false)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!token) return

  loading.value = true
  try {
    const { data, error, message } = await api.post<{ success: boolean; message: string }>('/auth/password-reset-confirm', {
      token,
      newPassword: event.data.password
    })

    if (error) {
      toast.add({
        title: 'Error',
        description: message || 'An error occurred resetting your password.',
        color: 'error'
      })
      return
    }

    toast.add({
      title: 'Success',
      description: data?.message || 'Your password has been successfully reset. You can now log in.',
      color: 'primary'
    })
    router.push('/login')
  } catch (err: any) {
    toast.add({
      title: 'Error',
      description: err.message || 'An unexpected error occurred.',
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
    <UCard class="w-full max-w-md">
      <template #header>
        <div class="text-center">
          <h2 class="text-3xl font-extrabold text-gray-900 dark:text-white">
            Set New Password
          </h2>
          <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Please enter your new password below.
          </p>
        </div>
      </template>

      <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
        <div class="flex flex-col gap-4">
          <UFormField label="New Password" name="password">
            <UFieldGroup class="w-full">
              <UInput v-model="state.password" :type="showPassword ? 'text' : 'password'" placeholder="Enter new password"
                class="w-full" color="neutral" variant="outline">
                <template #trailing>
                  <UButton :padded="false" color="neutral" variant="link"
                    :icon="showPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                    @click="showPassword = !showPassword" />
                </template>
              </UInput>
            </UFieldGroup>
          </UFormField>

          <UFormField label="Confirm Password" name="confirmPassword">
            <UFieldGroup class="w-full">
              <UInput v-model="state.confirmPassword" :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="Confirm new password" class="w-full" color="neutral" variant="outline">
                <template #trailing>
                  <UButton :padded="false" color="neutral" variant="link"
                    :icon="showConfirmPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                    @click="showConfirmPassword = !showConfirmPassword" />
                </template>
              </UInput>
            </UFieldGroup>
          </UFormField>
        </div>

        <div class="flex items-center justify-end text-sm">
          <NuxtLink to="/login" class="font-medium text-primary-600 hover:text-primary-500">
            Back to login
          </NuxtLink>
        </div>

        <UButton type="submit" color="primary" block :loading="loading">
          Reset Password
        </UButton>
      </UForm>
    </UCard>
  </div>
</template>