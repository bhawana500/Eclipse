"use client";

import { ReactNode } from "react";
import { useAuthSession } from "@/hooks/useAuthSession";

interface AuthProviderProps {
    children: ReactNode;
}

export default function AuthProvider({children}: AuthProviderProps){
    useAuthSession();
    return children;
}