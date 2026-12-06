"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";

import { AuthFormHeader } from "@/components/forms/AuthFormHeader";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordInput } from "@/components/ui/password-input";
import authService from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";
import { applyApiFieldErrors, getApiErrorMessage } from "@/lib/api-error";
import { resetPasswordSchema, ResetPasswordSchema } from "@/lib/auth-schema";

interface ResetPasswordFormProps {
    uid: string;
    token: string;
}

export default function ResetPasswordForm({ uid, token }: ResetPasswordFormProps) {
    const { isAuthenticated } = useAuth();
    const [serverError, setServerError] = useState<string | null>(null);
    const [isDone, setIsDone] = useState(false);

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordSchema>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            new_password: "",
            confirm_password: "",
        },
    });

    const onSubmit = async (data: ResetPasswordSchema) => {
        setServerError(null);

        try {
            await authService.resetPassword({ uid, token, ...data });
            setIsDone(true);
        } catch (error: unknown) {
            // uid/token errors mean the link itself is bad, so they go in the banner
            if (!applyApiFieldErrors(error, setError, ["new_password", "confirm_password"])) {
                setServerError(getApiErrorMessage(error, "This reset link is invalid or has expired."));
            }
        }
    };

    if (isDone) {
        const next = isAuthenticated ? "/dashboard" : "/login";

        return (
            <div>
                <div className="mb-6 flex size-11 items-center justify-center rounded-full bg-success/10 text-success">
                    <CircleCheck className="size-5" />
                </div>
                <AuthFormHeader
                    title="Password updated"
                    description="Your password has been reset. You can now sign in with your new password."
                />
                <Link href={next} className={buttonVariants({ className: "w-full" })}>
                    {isAuthenticated ? "Go to dashboard" : "Sign in"}
                </Link>
            </div>
        );
    }

    return (
        <>
            <AuthFormHeader
                title="Set a new password"
                description="Choose a strong password you haven't used before."
            />

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                {serverError && (
                    <Alert>
                        {serverError}{" "}
                        <Link href="/forgot-password" className="font-medium underline">
                            Request a new link
                        </Link>
                    </Alert>
                )}

                <FormField id="new_password" label="New password" error={errors.new_password?.message}>
                    <PasswordInput
                        id="new_password"
                        autoComplete="new-password"
                        aria-invalid={!!errors.new_password}
                        {...register("new_password")}
                    />
                </FormField>

                <FormField
                    id="confirm_password"
                    label="Confirm new password"
                    error={errors.confirm_password?.message}
                >
                    <PasswordInput
                        id="confirm_password"
                        autoComplete="new-password"
                        aria-invalid={!!errors.confirm_password}
                        {...register("confirm_password")}
                    />
                </FormField>

                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                    Reset password
                </Button>
            </form>
        </>
    );
}
