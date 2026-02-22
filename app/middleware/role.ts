import { useAuth } from "../composables/useAuth";

export default defineNuxtRouteMiddleware((to) => {
    const { isLoggedIn, getUserRole } = useAuth();

    // If the user is not logged in, redirect to login
    if (!isLoggedIn.value) {
        return navigateTo("/login");
    }

    // Get required roles from route meta
    const requiredRoles = to.meta.roles as string | string[] | undefined;

    // If no roles are required, allow access
    if (!requiredRoles) {
        return;
    }

    // Get current user role
    const userRole = getUserRole();

    // If user has no role but roles are required, redirect to unauthorized
    if (!userRole) {
        return navigateTo("/");
    }

    // Convert requiredRoles to an array if it's a single string
    const rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

    // Check if user role matches any of the required roles
    const hasAccess = rolesArray.includes(userRole);

    if (!hasAccess) {
        // If user doesn't have the required role, redirect to home or unauthorized page
        // You might want to create a dedicated /unauthorized page later
        return navigateTo("/");
    }
});
