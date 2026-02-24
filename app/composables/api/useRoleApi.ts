import type { Role } from '~/types'

export interface CreateRoleDto {
    name: string
    description: string
}

export interface UpdateRoleDto {
    name?: string
    description?: string
    permissions?: number[]
}

export const useRoleApi = () => {
    // FETCH
    const fetchRoles = async () => {
        const api = useApi()
        return await api.get<Role[]>('/rbac/roles')
    }

    const fetchRole = async (id: number | string) => {
        const api = useApi()
        return await api.get<Role>(`/rbac/roles/${id}`)
    }

    const createRole = async (data: CreateRoleDto) => {
        const api = useApi()
        return await api.post<Role>('/rbac/roles', data)
    }

    const deleteRole = async (id: number | string) => {
        const api = useApi()
        return await api.del(`/rbac/roles/${id}`)
    }

    const updateRole = async (id: number | string, data: UpdateRoleDto) => {
        const api = useApi()
        return await api.put<Role>(`/rbac/roles/${id}`, data)
    }

    const addPermissionsToRole = async (id: number | string, permissionIds: number[]) => {
        const api = useApi()
        return await api.post<Role>(`/rbac/roles/${id}/permissions/bulk`, { permissionIds })
    }

    const removePermissionsFromRole = async (id: number | string, permissionIds: number[]) => {
        const api = useApi()
        return await api.fetchData<Role>(`/rbac/roles/${id}/permissions/bulk`, {
            method: 'DELETE',
            body: JSON.stringify({ permissionIds })
        })
    }

    return {
        fetchRoles,
        fetchRole,
        createRole,
        updateRole,
        deleteRole,
        addPermissionsToRole,
        removePermissionsFromRole
    }
}
