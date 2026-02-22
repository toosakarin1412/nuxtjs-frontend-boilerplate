export default defineNuxtRouteMiddleware((to) => {
    const { isLoggedIn } = useAuth();
    const toast = useToast()

    // Define routes that require authentication
    const protectedRoutes = [
        '/dashboard',
        '/dashboard/**'
    ];

    // Check if the target route matches any of our protected patterns
    const isProtected = protectedRoutes.some(pattern => {
        if (pattern.endsWith('/**')) {
            const basePath = pattern.slice(0, -3);
            return to.path === basePath || to.path.startsWith(basePath + '/');
        }
        return to.path === pattern;
    });

    // If user is not logged in and navigating to a protected route, redirect to login
    if (!isLoggedIn.value && isProtected) {
        toast.add({
            title: 'Access Denied',
            description: 'You must login to access this page.',
            color: 'error',
            icon: 'i-heroicons-exclamation-circle-20-solid'
        });
        return navigateTo('/login');
    }

    // If user is already logged in, prevent them from accessing auth paths (like /login)
    if (isLoggedIn.value && ['/login', 'register'].includes(to.path)) {
        toast.add({
            title: 'Redirecting to Dashboard',
            description: 'You already login.',
            color: 'primary',
            icon: 'i-heroicons-exclamation-circle-20-solid'
        });
        return navigateTo('/dashboard');
    }
});
