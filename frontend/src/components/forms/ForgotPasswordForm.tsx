"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";

import { AuthFormHeader } from "@/components/forms/AuthFormHeader";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import authService from "@/services/auth.service";
import { applyApiFieldErrors, getApiErrorMessage } from "@/lib/api-error";
import { forgotPasswordSchema, ForgotPasswordSchema } from "@/lib/auth-schema";

export default function ForgotPasswordForm() {
    const [serverError, setServerError] = useState<string | null>(null);
    const [sentTo, setSentTo] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordSchema>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (data: ForgotPasswordSchema) => {
        setServerError(null);

        try {
            await authService.forgotPassword(data.email);
            setSentTo(data.email);
        } catch (error: unknown) {
            if (!applyApiFieldErrors(error, setError, ["email"])) {
                setServerError(getApiErrorMessage(error));
            }
        }
    };

    const backToLogin = (
        <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
            <ArrowLeft className="size-4" />
            Back to sign in
        </Link>
    );

    if (sentTo) {
        return (
            <div>
                <div className="mb-6 flex size-11 items-center justify-center rounded-full bg-muted">
                    <Mail className="size-5" />
                </div>
                <AuthFormHeader
                    title="Check your email"
                    description={`We sent a password reset link to ${sentTo}. The link expires after a while, so use it soon.`}
                />
                <Button variant="outline" className="w-full" onClick={() => setSentTo(null)}>
                    Use a different email
                </Button>
                {backToLogin}
            </div>
        );
    }

    return (
        <>
            <AuthFormHeader
                title="Forgot your password?"
                description="Enter your account email and we'll send you a link to reset it."
            />

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                {serverError && <Alert>{serverError}</Alert>}

                <FormField id="email" label="Email" error={errors.email?.message}>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        aria-invalid={!!errors.email}
                        {...register("email")}
                    />
                </FormField>

                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                    Send reset link
                </Button>
            </form>

            {backToLogin}
        </>
    );
}
