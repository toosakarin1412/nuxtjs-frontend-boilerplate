<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '#ui/types'

definePageMeta({
  layout: false
})

const router = useRouter()
const toast = useToast()
const api = useApi()

const loading = ref(false)

const schema = z.object({
  email: z.string().email('Invalid email address').min(1, 'Email is required')
})

type Schema = z.output<typeof schema>

const state = reactive({
  email: ''
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  try {
    const { data, error, message } = await api.post<{ success: boolean; message: string }>('/auth/forgot-password', { email: event.data.email })
    
    if (error) {
      toast.add({
        title: 'Error',
        description: message || 'An error occurred. Please try again later.',
        color: 'error'
      })
      return
    }

    toast.add({
      title: 'Success',
      description: data?.message || 'If an account with that email exists, we have sent a password reset link.',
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
            Forgot Password
          </h2>
          <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Enter your email to receive a password reset link.
          </p>
        </div>
      </template>

      <UForm
        :schema="schema"
        :state="state"
        class="space-y-6"
        @submit="onSubmit"
      >
        <div class="flex flex-col gap-4">
          <UFormField
            label="Email Address"
            name="email"
          >
            <UFieldGroup class="w-full">
              <UInput
                v-model="state.email"
                type="email"
                placeholder="Enter your email"
                autocomplete="email"
                class="w-full"
                color="neutral"
                variant="outline"
              />
            </UFieldGroup>
          </UFormField>
        </div>

        <div class="flex items-center justify-end text-sm">
          <NuxtLink
            to="/login"
            class="font-medium text-primary-600 hover:text-primary-500"
          >
            Back to login
          </NuxtLink>
        </div>

        <UButton
          type="submit"
          color="primary"
          block
          :loading="loading"
        >
          Send Reset Link
        </UButton>
      </UForm>
    </UCard>
  </div>
</template>