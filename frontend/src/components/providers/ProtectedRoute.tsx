"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { FullPageSpinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/useAuth";

interface ProtectedRouteProps { children: ReactNode; }

export default function ProtectedRoute({
    children,
}: ProtectedRouteProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, isInitialized } = useAuth();

    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        }
    }, [isInitialized, isAuthenticated, pathname, router]);

    if (!isInitialized || !isAuthenticated) {
        return <FullPageSpinner />;
    }

    return children;
}
