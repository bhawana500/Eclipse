import axios from "axios";

import authService from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";

// Shared promise so the restore runs once per page load. React StrictMode runs
// effects twice in dev, and with ROTATE_REFRESH_TOKENS + BLACKLIST_AFTER_ROTATION
// a second refresh with the same token would be rejected and log the user out.
let sessionPromise: Promise<void> | null = null;

const waitForHydration = () =>
    new Promise<void>((resolve) => {
        if (useAuthStore.persist.hasHydrated()) {
            resolve();
            return;
        }

        const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
            unsubscribe();
            resolve();
        });
    });

const runRestore = async () => {
    await waitForHydration();

    const store = useAuthStore.getState();

    if (!store.refreshToken) {
        store.setInitializing(false);
        return;
    }

    try {
        const response = await authService.refresh(store.refreshToken);

        store.setTokens(response.access, response.refresh ?? store.refreshToken);

        const user = await authService.me();

        store.setUser(user);
    } catch (error) {
        // Only drop the stored token when the server rejected it; on a network
        // error keep it so the next page load can try again.
        if (axios.isAxiosError(error) && error.response) {
            store.clearAuth();
        }
    } finally {
        useAuthStore.getState().setInitializing(false);
    }
};

export const restoreSession = () => {
    if (!sessionPromise) {
        sessionPromise = runRestore();
    }

    return sessionPromise;
};
