import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-7", className)}>
            <circle cx="16" cy="16" r="13" fill="var(--accent)" />
            {/* Disc matches the surface behind the logo; override with [--logo-disc:...] */}
            <circle cx="20" cy="13" r="11" fill="var(--logo-disc, var(--background))" />
        </svg>
    );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
    return (
        <Link href={href} className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
            <LogoMark />
            <span className="text-lg">Eclipse</span>
        </Link>
    );
}
