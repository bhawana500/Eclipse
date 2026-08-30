"use client";

import { useEffect, useState } from "react";

import authService from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { clear } from "console";

export const useAuthSession = () => {
    const [isInitializing, setIsInitializing] = useState(true);

    const refreshToken = useAuthStore(
        (state) => state.refreshToken
    );

    const setUser = useAuthStore(
        (state) => state.setUser
    );
    
    const setAccessToken = useAuthStore(
        (state) => state.setAccessToken
    );

    const clearAuth = useAuthStore(
        (state) => state.clearAuth
    );

    useEffect(() => {
        const restoreSession = async () => {
            if (!refreshToken) {
                setIsInitializing(false);
                return;
            }

            try {
                const response = await authService.refresh( refreshToken );

                setAccessToken(response.access);

                const user = await authService.me();
                
                setUser(user);

            } catch {
                clearAuth();
            } finally {
                setIsInitializing(false);
            }
        };

        restoreSession();
    }, [refreshToken, setAccessToken, setUser, clearAuth]);

    return {
        isInitializing,
    };
};
