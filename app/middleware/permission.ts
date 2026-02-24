export default defineNuxtRouteMiddleware((to, from) => {
    const auth = useAuth()

    // If no token or token is expired, redirect to login
    if (!auth.isLoggedIn.value) {
        return navigateTo('/login')
    }

    // Get the required permission from the route meta
    const requiredPermission = to.meta.permission as string | string[]

    const toast = useToast()

    if (requiredPermission) {
        // If it's an array of permissions, we check if the user has ANY of them
        if (Array.isArray(requiredPermission)) {
            const hasAnyPermission = requiredPermission.some(permission => auth.hasPermission(permission))
            if (!hasAnyPermission) {
                // Show access denied toast
                toast.add({
                    title: 'Access Denied',
                    description: 'You do not have the required permissions to view this page.',
                    color: 'error',
                    icon: 'i-lucide-shield-alert'
                })
                // return navigateTo('/') // or return abortNavigation() or navigateTo('/403')
                return abortNavigation()
            }
        } else {
            // If it's a single permission string
            if (!auth.hasPermission(requiredPermission)) {
                // Show access denied toast
                toast.add({
                    title: 'Access Denied',
                    description: 'You do not have the required permissions to view this page.',
                    color: 'error',
                    icon: 'i-lucide-shield-alert'
                })
                return abortNavigation()
            }
        }
    }
})
