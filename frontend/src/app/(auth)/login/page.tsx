import type { Metadata } from "next";

import LoginForm from "@/components/forms/LoginForm";
import GuestRoute from "@/components/providers/GuestRoute";

export const metadata: Metadata = {
    title: "Sign in",
};

export default function LoginPage() {
    return (
        <GuestRoute>
            <LoginForm />
        </GuestRoute>
    );
}
