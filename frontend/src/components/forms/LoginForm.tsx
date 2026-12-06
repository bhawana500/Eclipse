"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { AuthFormHeader } from "@/components/forms/AuthFormHeader";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useAuth } from "@/hooks/useAuth";
import { getApiErrorMessage } from "@/lib/api-error";
import { loginSchema, LoginSchema } from "@/lib/auth-schema";

export default function LoginForm() {
    const { login } = useAuth();
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginSchema>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (data: LoginSchema) => {
        setServerError(null);

        try {
            // GuestRoute redirects once the store says we're authenticated
            await login(data);
        } catch (error: unknown) {
            setServerError(getApiErrorMessage(error, "Login failed. Please try again."));
        }
    };

    return (
        <>
            <AuthFormHeader
                title="Welcome back"
                description="Sign in to your Eclipse account."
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

                <FormField
                    id="password"
                    label="Password"
                    error={errors.password?.message}
                    action={
                        <Link
                            href="/forgot-password"
                            className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                        >
                            Forgot password?
                        </Link>
                    }
                >
                    <PasswordInput
                        id="password"
                        autoComplete="current-password"
                        aria-invalid={!!errors.password}
                        {...register("password")}
                    />
                </FormField>

                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                    Sign in
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-medium text-foreground hover:underline">
                    Create one
                </Link>
            </p>
        </>
    );
}
