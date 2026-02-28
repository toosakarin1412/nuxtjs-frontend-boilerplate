<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '#ui/types'

definePageMeta({
  layout: false
})

const auth = useAuth()
const router = useRouter()
const toast = useToast()

const loading = ref(false)
const showPassword = ref(false)

const schema = z.object({
  email: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required')
})

type Schema = z.output<typeof schema>

const state = reactive({
  email: '',
  password: ''
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  try {
    await auth.login(event.data.email, event.data.password)
    toast.add({
      title: 'Success',
      description: 'Logged in successfully',
      color: 'primary'
    })
    // Redirect to dashboard or home after successful login
    router.push('/dashboard')
  } catch (error: unknown) {
    toast.add({
      title: 'Error',
      description: error instanceof Error ? error.message : 'An error occurred during login',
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
            Sign in to your account
          </h2>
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
            label="Username"
            name="username"
          >
            <UFieldGroup class="w-full">
              <UInput
                v-model="state.email"
                type="text"
                placeholder="Enter your username"
                autocomplete="username"
                class="w-full"
                color="neutral"
                variant="outline"
              />
            </UFieldGroup>
          </UFormField>

          <UFormField
            label="Password"
            name="password"
          >
            <UFieldGroup class="w-full">
              <UInput
                v-model="state.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter your password"
                autocomplete="current-password"
                class="w-full"
                color="neutral"
                variant="outline"
              >
                <template #trailing>
                  <UButton
                    color="neutral"
                    variant="link"
                    :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                    @click="showPassword = !showPassword"
                    :padded="false"
                  />
                </template>
              </UInput>
            </UFieldGroup>
          </UFormField>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <UCheckbox
              id="remember-me"
              name="remember-me"
              label="Remember me"
            />
          </div>

          <div class="text-sm">
            <a
              href="/forgot-password"
              class="font-medium text-primary-600 hover:text-primary-500"
            >
              Forgot your password?
            </a>
          </div>
        </div>

        <UButton
          type="submit"
          color="primary"
          block
          :loading="loading"
        >
          Sign in
        </UButton>
      </UForm>
    </UCard>
  </div>
</template>
