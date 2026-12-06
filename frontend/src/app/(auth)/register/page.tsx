import type { Metadata } from "next";

import RegisterForm from "@/components/forms/RegisterForm";
import GuestRoute from "@/components/providers/GuestRoute";

export const metadata: Metadata = {
    title: "Create account",
};

export default function RegisterPage() {
    return (
        <GuestRoute>
            <RegisterForm />
        </GuestRoute>
    );
}
