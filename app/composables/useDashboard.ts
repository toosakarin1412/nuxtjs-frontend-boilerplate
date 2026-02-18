import { createSharedComposable } from '@vueuse/core'

const _useDashboard = () => {
    const route = useRoute()
    const router = useRouter()
    const isNotificationsSlideoverOpen = ref(false)
    const pageTitle = ref("Home")

    defineShortcuts({
        'g-h': () => router.push('/'),
        'n': () => isNotificationsSlideoverOpen.value = !isNotificationsSlideoverOpen.value
    })

    watch(() => route.fullPath, () => {
        isNotificationsSlideoverOpen.value = false
    })

    return {
        isNotificationsSlideoverOpen,
        pageTitle
    }
}

export const useDashboard = createSharedComposable(_useDashboard)