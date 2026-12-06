"use client";

import {ReactNode, useEffect} from "react";
import { useRouter } from "next/navigation";

import { FullPageSpinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/useAuth";
import { getPostLoginRedirect } from "@/lib/redirect";

interface GuestRouteProps { children: ReactNode; }

export default function GuestRoute({
    children,
}: GuestRouteProps) {
    const router = useRouter();
    // const isAuthenticated = useAuth().isAuthenticated; its equal to this
    const { isAuthenticated, isInitialized } = useAuth();

    useEffect(() => {
        if (isInitialized && isAuthenticated) {
            // Also handles the redirect right after login/register succeeds.
            router.replace(getPostLoginRedirect());
        }
    }, [isInitialized, isAuthenticated, router]);

    if (!isInitialized || isAuthenticated){
        return <FullPageSpinner />;
    }

    return children;
}
