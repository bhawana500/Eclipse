import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types/auth";

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    // true once the startup session restore has finished (success or not)
    isInitializing: boolean;
    hasHydrated: boolean;

    setUser: (user: User | null) => void;
    setTokens: (accessToken: string, refreshToken: string) => void;
    setAccessToken: (accessToken: string) => void;
    setAuth: (
        user: User,
        accessToken: string,
        refreshToken: string
    ) => void;
    setInitializing: (isInitialized: boolean) => void;
    setHasHydrated: (hasHydrated: boolean) => void;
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
        isInitializing: true,
        hasHydrated: false,

        setUser: (user) =>
            set({
                user,
                isAuthenticated: user!== null,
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

        setInitializing: (isInitializing) =>
            set({
                isInitializing,
            }),
        
        setHasHydrated: (hasHydrated) =>
            set({
                hasHydrated,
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

        onRehydrateStorage: () => (state) => {
            state?.setHasHydrated(true);
        },
    }
  )
);
