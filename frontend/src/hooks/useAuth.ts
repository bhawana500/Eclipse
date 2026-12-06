"use client";

import authService from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { LoginRequest, RegisterRequest } from "@/types/auth";

export const useAuth = () => {
    const user = useAuthStore((state) => state.user);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const isInitializing = useAuthStore((state) => state.isInitializing);

    const login = async (data: LoginRequest) => {
        const response = await authService.login(data);

        useAuthStore.getState().setAuth(
            response.user,
            response.tokens.access,
            response.tokens.refresh
        );

        return response;
    };

    // Backend register does not return tokens, so sign in right after.
    const register = async (data: RegisterRequest) => {
        await authService.register(data);

        return login({
            email: data.email,
            password: data.password,
        });
    };

    const logout = async () => {
        const { refreshToken, clearAuth } = useAuthStore.getState();

        try {
            if (refreshToken) {
                await authService.logout(refreshToken);
            }
        } catch {
            // Token may already be expired or blacklisted; sign out locally anyway.
        } finally {
            clearAuth();
        }
    };

    return {
        user,
        isAuthenticated,
        isInitialized: !isInitializing,
        login,
        register,
        logout,
    };
};
