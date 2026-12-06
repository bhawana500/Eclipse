import type { Metadata } from "next";

import ForgotPasswordForm from "@/components/forms/ForgotPasswordForm";
import GuestRoute from "@/components/providers/GuestRoute";

export const metadata: Metadata = {
    title: "Forgot password",
};

export default function ForgotPasswordPage() {
    return (
        <GuestRoute>
            <ForgotPasswordForm />
        </GuestRoute>
    );
}
