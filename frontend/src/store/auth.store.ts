import { create } from "zustand";

import { persist } from "zustand/middleware";

import { User } from "@/types/auth";

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;

    setUser: (user: User | null) => void;

    setTokens: (
        accessToken: string,
        refreshToken: string
    ) => void;

    setAccessToken: (accessToken: string) => void;

    setAuth: (
        user: User,
        accessToken: string,
        refreshToken: string
    ) => void;

    clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
    // persist is what connects your Zustand store to browser storage automatically.
  persist(
    (set) =>  ({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,

        setUser: (user) => 
            set({
                user,
                isAuthenticated: !!user,
            }),

        setTokens: (accessToken, refreshToken) =>
            set({
                accessToken,
                refreshToken,
            }),

        setAccessToken: (accessToken) =>
            set({
                accessToken,
            }),

        setAuth: (user, accessToken, refreshToken) => 
            set({
                user,
                accessToken,
                refreshToken,
                isAuthenticated: true,
            }),

        clearAuth: () => 
            set({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
            }),
    }),
    {     //name of the storage at browser
        name: "eclipse-auth",
        // from store save only refreshToken
        partialize: (state) => ({
            refreshToken: state.refreshToken,
        }),
    }
  )
);