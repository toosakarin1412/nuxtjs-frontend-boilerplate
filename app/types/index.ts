import type { AvatarProps } from '@nuxt/ui'

export type UserStatus = 'subscribed' | 'unsubscribed' | 'bounced'

export interface Notification {
    id: number
    unread?: boolean
    sender: User
    body: string
    date: string
}

export interface User {
    id: number
    name: string
    email: string
    avatar?: AvatarProps
    status: UserStatus
    location: string
}