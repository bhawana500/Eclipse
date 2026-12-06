import { ReactNode } from "react";

import AppShell from "@/components/layout/AppShell";
import ProtectedRoute from "@/components/providers/ProtectedRoute";

export default function AppLayout({ children }: { children: ReactNode }) {
    return (
        <ProtectedRoute>
            <AppShell>{children}</AppShell>
        </ProtectedRoute>
    );
}
