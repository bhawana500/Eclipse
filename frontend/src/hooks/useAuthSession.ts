"use client";

import { useEffect } from "react";

import { restoreSession } from "@/lib/session";
import { useAuthStore } from "@/store/auth.store";

export const useAuthSession = () => {
    const isInitializing = useAuthStore(
        (state) => state.isInitializing
    );

    // Runs once per page load; restoreSession() guards against double-invoke.
    useEffect(() => {
        restoreSession();
    }, []);

    return {
        isInitializing,
    };
};
