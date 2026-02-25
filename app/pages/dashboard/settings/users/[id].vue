<template>
    <div class="px-6 space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between w-full">
            <div class="flex justify-between w-full">
                <div class="flex items-center gap-4">
                    <UButton icon="i-lucide-arrow-left" size="xl" color="neutral" variant="ghost"
                        to="/dashboard/settings/users" title="Back to Users" />
                    <div class="flex items-center gap-3">
                        <div class="relative group" v-if="userData">
                            <UAvatar :src="config.public.apiBaseUrl+'/'+userData.avatar" :alt="userData.name" size="xl" />
                            <label class="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-full" title="Upload Photo">
                                <UIcon v-if="!isUploadingAvatar" name="i-lucide-camera" class="w-5 h-5" />
                                <UIcon v-else name="i-lucide-loader-2" class="w-5 h-5 animate-spin" />
                                <input type="file" accept="image/*" class="hidden" @change="handleFileUpload" :disabled="isUploadingAvatar" />
                            </label>
                        </div>
                        <div>
                            <div class="flex items-center gap-2">
                                <h2 class="text-xl font-semibold text-highlighted">
                                    {{ userData?.name || 'Loading...' }}
                                </h2>
                                <div class="flex items-center gap-2">
                                    <UButton icon="i-lucide-pencil" size="xs" color="neutral" variant="ghost"
                                        @click="openEditModal" title="Edit Profile Details" />
                                </div>
                            </div>
                            <p class="text-muted text-sm mt-0.5">
                                {{ userData?.email || 'No email' }}
                            </p>
                        </div>
                    </div>
                </div>
                <div class="flex items-center">
                    <UButton icon="i-lucide-key" label="Reset Password" size="md" color="primary" variant="solid" class="p-2"
                        @click="isResetPasswordModalOpen = true" />
                </div>
            </div>
        </div>

        <!-- User Information Cards -->
        <div v-if="!loading" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <UCard>
                <div class="flex items-start justify-between">
                    <div class="flex items-center gap-4">
                        <div class="p-3 bg-primary/10 rounded-lg text-primary">
                            <UIcon name="i-lucide-mail" class="w-6 h-6" />
                        </div>
                        <div>
                            <p class="text-sm font-medium text-muted">Email Address</p>
                            <h3 class="text-lg font-medium text-highlighted mt-1 truncate">{{ userData?.email || '-'
                            }}
                            </h3>
                        </div>
                    </div>
                    <UButton icon="i-lucide-pencil" size="sm" color="neutral" variant="ghost" @click="openEditModal"
                        title="Edit Email" />
                </div>
            </UCard>
            <UCard>
                <div class="flex items-start justify-between">
                    <div class="flex items-center gap-4">
                        <div class="p-3 bg-secondary/10 rounded-lg text-secondary">
                            <UIcon name="i-lucide-shield-check" class="w-6 h-6" />
                        </div>
                        <div>
                            <p class="text-sm font-medium text-muted">Role</p>
                            <h3 class="text-lg font-medium text-highlighted mt-1 capitalize">{{ typeof userData?.role
                                === 'object' ? userData?.role?.name : (userData?.role || '-') }}</h3>
                        </div>
                    </div>
                    <UButton icon="i-lucide-pencil" size="sm" color="neutral" variant="ghost" @click="openEditModal"
                        title="Edit Role" />
                </div>
            </UCard>
            <UCard>
                <div class="flex items-start justify-between">
                    <div class="flex items-center gap-4">
                        <div class="p-3 bg-stone-500/10 rounded-lg text-stone-500">
                            <UIcon name="i-lucide-phone" class="w-6 h-6" />
                        </div>
                        <div>
                            <p class="text-sm font-medium text-muted">Phone Number</p>
                            <h3 class="text-lg font-medium text-highlighted mt-1">{{ userData?.phone || 'Not provided'
                            }}</h3>
                        </div>
                    </div>
                    <UButton icon="i-lucide-pencil" size="sm" color="neutral" variant="ghost" @click="openEditModal"
                        title="Edit Phone" />
                </div>
            </UCard>
        </div>

        <div v-if="loading" class="text-center py-8 text-muted">
            Loading user profile...
        </div>

        <div v-if="!loading && rolePermissions.length > 0" class="mt-8">
            <h3 class="text-lg font-medium text-highlighted border-b border-default pb-2 mb-4">
                Assigned Permissions (Inherited from Role)
            </h3>

            <PermissionsAccordion :loading="false" :permissions="rolePermissions" :hideActions="true" />
        </div>

        <!-- Edit Profile Modal -->
        <UModal v-model:open="isEditModalOpen" title="Edit User Details">
            <template #content>
                <div class="p-6 space-y-4">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold text-highlighted">Edit User Details</h3>
                        <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="sm"
                            @click="isEditModalOpen = false" />
                    </div>

                    <form @submit.prevent="saveUserDetails" class="space-y-4 mt-4 overflow-visible">
                        <UFormField label="Name">
                            <UInput v-model="editForm.name" type="text" placeholder="John Doe" icon="i-lucide-user"
                                required class="w-full" />
                        </UFormField>

                        <UFormField label="Email Address">
                            <UInput v-model="editForm.email" type="email" placeholder="user@example.com"
                                icon="i-lucide-mail" required class="w-full" />
                        </UFormField>

                        <UFormField label="Phone Number">
                            <UInput v-model="editForm.phone" type="tel" placeholder="+1234567890" icon="i-lucide-phone"
                                class="w-full" />
                        </UFormField>

                        <UFormField label="Role">
                            <USelectMenu v-model="editForm.role" :items="roleOptions" valueKey="value" labelKey="label"
                                placeholder="Select a role" class="w-full" />
                        </UFormField>

                        <div class="flex justify-end gap-3 pt-4">
                            <UButton label="Cancel" color="neutral" variant="ghost" @click="isEditModalOpen = false" />
                            <UButton type="submit" label="Save Changes" color="primary" :loading="isSaving" />
                        </div>
                    </form>
                </div>
            </template>
        </UModal>

        <!-- Reset Password Modal -->
        <UsersResetPasswordModal v-model:open="isResetPasswordModalOpen" :loading="isResettingPassword" @save="saveNewPassword" />
    </div>
</template>

<script setup lang="ts">
import type { User, Permission } from '@/types'
import { useUserApi } from '~/composables/api/useUserApi'
import { useRoleApi } from '~/composables/api/useRoleApi'

const route = useRoute()
const config = useRuntimeConfig()
const userId = route.params.id as string

const { pageTitle } = useDashboard()
pageTitle.value = 'User Profile'

const toast = useToast()
const { fetchUserById, updateUser, uploadAvatar } = useUserApi()
const { fetchRole, fetchRoles } = useRoleApi()

const userData = ref<User | null>(null)
const rolePermissions = ref<Permission[]>([])
const loading = ref(true)

const roleOptions = ref<{ label: string, value: number | string }[]>([])

const fetchInitialData = async () => {
    try {
        loading.value = true

        // Fetch roles for the dropdown
        const rolesRes = await fetchRoles()
        if (rolesRes.data) {
            roleOptions.value = rolesRes.data.map(r => ({ label: r.name, value: r.id }))
        }

        const response = await fetchUserById(userId)
        userData.value = response.data || null

        // If user has a role object with an ID, fetch the role to get the permissions
        const role = userData.value?.role
        if (role && typeof role === 'object' && role.id) {
            try {
                const roleResponse = await fetchRole(role.id.toString())
                if (roleResponse.data && (roleResponse.data as any).permissions) {
                    rolePermissions.value = (roleResponse.data as any).permissions as Permission[]
                }
            } catch (err) {
                console.error('Failed to fetch user role permissions', err)
            }
        }
    } catch (error) {
        console.error('Failed to fetch user details', error)
    } finally {
        loading.value = false
    }
}

const isEditModalOpen = ref(false)
const isSaving = ref(false)
const editForm = reactive({
    name: '',
    email: '',
    phone: '',
    role: undefined as number | string | undefined
})

const openEditModal = () => {
    editForm.name = userData.value?.name || ''
    editForm.email = userData.value?.email || ''
    editForm.phone = userData.value?.phone || ''

    // Set initial role value
    const userRole = userData.value?.role
    if (userRole && typeof userRole === 'object' && userRole.id) {
        editForm.role = userRole.id
    } else if (typeof userRole === 'string' || typeof userRole === 'number') {
        editForm.role = userRole
    } else {
        editForm.role = undefined
    }

    isEditModalOpen.value = true
}

const saveUserDetails = async () => {
    try {
        isSaving.value = true
        const payload: any = {
            name: editForm.name,
            email: editForm.email,
            phone: editForm.phone
        }

        if (editForm.role !== undefined) {
            payload.role = editForm.role
        }

        await updateUser(userId, payload)
        toast.add({ title: 'Success', description: 'User details updated successfully', color: 'success' })
        isEditModalOpen.value = false
        await fetchInitialData()
    } catch (e: any) {
        toast.add({ title: 'Error', description: e?.response?.data?.message || 'Failed to update user', color: 'error' })
    } finally {
        isSaving.value = false
    }
}

const isResetPasswordModalOpen = ref(false)
const isResettingPassword = ref(false)

const saveNewPassword = async (newPasswordValue: string) => {
    try {
        isResettingPassword.value = true
        await updateUser(userId, {
            password: newPasswordValue
        })
        toast.add({ title: 'Success', description: 'Password reset successfully', color: 'success' })
        isResetPasswordModalOpen.value = false
    } catch (e: any) {
        toast.add({ title: 'Error', description: e?.response?.data?.message || 'Failed to reset password', color: 'error' })
    } finally {
        isResettingPassword.value = false
    }
}

onMounted(() => {
    fetchInitialData()
})

const isUploadingAvatar = ref(false)

const handleFileUpload = async (event: Event) => {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    if (!file) return;
    
    try {
        isUploadingAvatar.value = true;
        await uploadAvatar(userId, file);
        toast.add({ title: 'Success', description: 'Profile photo updated successfully', color: 'success' });
        await fetchInitialData(); // Refresh to show new avatar
        
        // Refresh the global authenticated user avatar state if the user uploaded their own avatar
        const auth = useAuth();
        await auth.fetchAndUpdateUserAvatar(userId);
    } catch (e: any) {
        toast.add({ title: 'Error', description: e?.response?.data?.message || 'Failed to upload photo', color: 'error' });
    } finally {
        isUploadingAvatar.value = false;
        input.value = ''; // Reset input
    }
}
</script>