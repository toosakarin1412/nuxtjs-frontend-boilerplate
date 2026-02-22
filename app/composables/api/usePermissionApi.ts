import type { Permission } from '~/types'

export interface CreatePermissionDto {
  name: string
  description: string
}

export interface UpdatePermissionDto {
  name?: string
  description?: string
}

export const usePermissionApi = () => {
  // FETCH
  const fetchPermissions = async () => {
    const api = useApi()
    return await api.get<Permission[]>('/rbac/permissions')
  }

  const fetchPermission = async (id: number | string) => {
    const api = useApi()
    return await api.get<Permission>(`/rbac/permission/${id}`)
  }

  return {
    // Fetch
    fetchPermissions,
    fetchPermission
  }
}
