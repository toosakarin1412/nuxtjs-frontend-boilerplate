import type { Role } from '~/types'

export interface CreateRoleDto {
    name: string
    description: string
}

export interface UpdateRoleDto {
    name?: string
    description?: string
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

    return {
        fetchRoles,
        fetchRole,
        createRole
    }
}
