import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const getInitials = (
    firstName?: string,
    lastName?: string,
    fallback = "?"
): string => {
    const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`;

    return (initials || fallback[0] || "?").toUpperCase();
};
