export type UserStatus = 'subscribed' | 'unsubscribed' | 'bounced'
export type UserRoles = 'superadmin'

export interface Notification {
  id: number
  unread?: boolean
  sender: User
  body: string
  date: string
}

export interface User {
  user_id?: number
  user_uuid?: string
  name: string
  email: string
  role: UserRoles | Partial<Role>
  phone?: string
  avatar?: { src?: string, alt?: string }
}

export interface Permission {
  id: number
  name: string
  description: string
}

export interface Role {
  id: number
  name: string
  description: string
  permissions?: Permission[]
  totalUsers?: number
}

export interface CreateUserDto {
  name: string
  email: string
  password?: string
  role: string | number
  phone?: string
  avatar?: string
}

export type UpdateUserDto = Partial<CreateUserDto>

