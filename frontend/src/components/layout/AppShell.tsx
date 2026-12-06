"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, LayoutDashboard, LogOut, Settings } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn, getInitials } from "@/lib/utils";

const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/projects", label: "Projects", icon: FolderKanban },
    { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        // ProtectedRoute sends us to /login once auth is cleared
        await logout();
    };

    const displayName =
        [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username;

    return (
        <div className="flex min-h-screen flex-1 flex-col md:flex-row">
            <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card [--logo-disc:var(--card)] md:flex">
                <div className="flex h-14 items-center border-b border-border px-4">
                    <Logo href="/dashboard" />
                </div>

                <nav className="flex-1 space-y-1 px-2.5 py-3">
                    {navItems.map(({ href, label, icon: Icon }) => {
                        const isActive = pathname.startsWith(href);

                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                                    isActive
                                        ? "bg-muted font-medium text-foreground"
                                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                )}
                            >
                                <Icon className={cn("size-4", isActive ? "text-foreground" : "text-muted-foreground")} />
                                {label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2.5 border-t border-border p-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                        {getInitials(user?.first_name, user?.last_name, user?.username)}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{displayName}</p>
                        <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleLogout}
                        isLoading={isLoggingOut}
                        aria-label="Sign out"
                        title="Sign out"
                    >
                        {!isLoggingOut && <LogOut className="size-4" />}
                    </Button>
                </div>
            </aside>

            {/* Mobile top bar */}
            <header className="sticky top-0 z-10 border-b border-border bg-card [--logo-disc:var(--card)] md:hidden">
                <div className="flex h-14 items-center justify-between px-4">
                    <Logo href="/dashboard" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        isLoading={isLoggingOut}
                    >
                        {!isLoggingOut && <LogOut className="size-4" />}
                        Sign out
                    </Button>
                </div>
                <nav className="flex gap-1 px-2 pb-2">
                    {navItems.map(({ href, label, icon: Icon }) => {
                        const isActive = pathname.startsWith(href);

                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-sm",
                                    isActive ? "bg-muted font-medium" : "text-muted-foreground"
                                )}
                            >
                                <Icon className="size-4" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>
            </header>

            <main className="flex-1 overflow-x-hidden">
                <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">{children}</div>
            </main>
        </div>
    );
}
