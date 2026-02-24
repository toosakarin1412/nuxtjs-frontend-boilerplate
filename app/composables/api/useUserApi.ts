import type { User, CreateUserDto, UpdateUserDto } from '~/types'

export const useUserApi = () => {
    const api = useApi()

    const fetchUsers = async () => {
        return await api.get<User[]>('/users')
    }

    const fetchUserById = async (id: number | string) => {
        return await api.get<User>(`/users/${id}`)
    }

    const createUser = async (data: CreateUserDto) => {
        return await api.post<User>('/users', data)
    }

    const updateUser = async (id: number | string, data: UpdateUserDto) => {
        return await api.patch<User>(`/users/${id}`, data)
    }

    const deleteUser = async (id: number | string) => {
        return await api.del<void>(`/users/${id}`)
    }

    const uploadAvatar = async (id: number | string, file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return await api.post<User>(`/users/${id}/avatar`, {
            body: formData,
            // Nitro/ohmyfetch will handle content-type automatically for FormData
        })
    }

    return {
        fetchUsers,
        fetchUserById,
        createUser,
        updateUser,
        deleteUser,
        uploadAvatar
    }
}
