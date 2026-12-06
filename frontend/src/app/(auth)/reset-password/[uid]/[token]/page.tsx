import type { Metadata } from "next";

import ResetPasswordForm from "@/components/forms/ResetPasswordForm";

export const metadata: Metadata = {
    title: "Reset password",
};

// Not wrapped in GuestRoute: a signed-in user may still open a reset link from email.
export default async function ResetPasswordPage({
    params,
}: {
    params: Promise<{ uid: string; token: string }>;
}) {
    const { uid, token } = await params;

    return <ResetPasswordForm uid={uid} token={token} />;
}
