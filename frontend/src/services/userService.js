import api from './api';
export const userService = {
    // Register new user
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },
    // Login user
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },
    // Logout user
    logout: async () => {
        // No logout endpoint in your current backend, just clear token locally
        return { message: 'Logged out locally' };
    },
    // Get current user profile
    getCurrentUser: async () => {
        const response = await api.get('/auth/me');
        const claims = response.data?.claims || {};

        const realmRoles = (claims?.realm_access?.roles || []).map((r) => String(r).toUpperCase());
        const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'ride-frontend';
        const clientRoles = (claims?.resource_access?.[clientId]?.roles || []).map((r) => String(r).toUpperCase());
        const roles = Array.from(new Set([...realmRoles, ...clientRoles]));

        return {
            id: claims.sub,
            username: claims.preferred_username,
            firstName: claims.given_name,
            lastName: claims.family_name,
            email: claims.email,
            roles,
        };
    },
    // Get user by ID
    getUserById: async (userId) => {
        const response = await api.get(`/users/${userId}/`);
        return response.data;
    },
    // Get user statistics
    getUserStats: async (userId) => {
        const response = await api.get(`/users/${userId}/stats/`);
        return response.data;
    },
    // Update user profile
    updateCurrentUser: async (userData, isFormData = false) => {
        // For FormData, don't set Content-Type manually (browser will add boundary)
        const config = isFormData ? {} : {};
        return (await api.patch('/users/me/', userData, config)).data;
    },

};


export default userService;
