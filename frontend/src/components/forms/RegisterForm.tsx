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
import { applyApiFieldErrors, getApiErrorMessage } from "@/lib/api-error";
import { registerSchema, RegisterSchema } from "@/lib/auth-schema";

const REGISTER_FIELDS = [
    "email",
    "username",
    "first_name",
    "last_name",
    "password",
    "confirm_password",
] as const;

export default function RegisterForm() {
    const { register: registerAccount } = useAuth();
    const [serverError, setServerError] = useState<string | null>( null );

    const {
        register,
        handleSubmit,
        setError,
        formState: {errors, isSubmitting},
    } = useForm<RegisterSchema>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            email: "",
            username: "",
            first_name: "",
            last_name: "",
            password: "",
            confirm_password: "",
        },
    });

    const onSubmit = async (data: RegisterSchema) => {
        setServerError(null);

        try {
            // GuestRoute redirects once the store says we're authenticated
            await registerAccount(data);
        } catch (error:unknown){
            // Field errors (e.g. "Email already exists.") show under their inputs;
            // anything else goes in the banner.
            if (!applyApiFieldErrors(error, setError, REGISTER_FIELDS)) {
                setServerError(
                    getApiErrorMessage(error, "Registration failed. Please check your details.")
                );
            }
        }
    };

    return (
        <>
            <AuthFormHeader
                title="Create your account"
                description="Start organizing your projects in minutes."
            />

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                {serverError && <Alert>{serverError}</Alert>}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="first_name" label="First name" error={errors.first_name?.message}>
                        <Input
                            id="first_name"
                            autoComplete="given-name"
                            aria-invalid={!!errors.first_name}
                            {...register("first_name")}
                        />
                    </FormField>

                    <FormField id="last_name" label="Last name" error={errors.last_name?.message}>
                        <Input
                            id="last_name"
                            autoComplete="family-name"
                            aria-invalid={!!errors.last_name}
                            {...register("last_name")}
                        />
                    </FormField>
                </div>

                <FormField id="username" label="Username" error={errors.username?.message}>
                    <Input
                        id="username"
                        autoComplete="username"
                        aria-invalid={!!errors.username}
                        {...register("username")}
                    />
                </FormField>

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

                <FormField id="password" label="Password" error={errors.password?.message}>
                    <PasswordInput
                        id="password"
                        autoComplete="new-password"
                        aria-invalid={!!errors.password}
                        {...register("password")}
                    />
                </FormField>
                {!errors.password && (
                    <p className="-mt-2 text-xs text-muted-foreground">
                        At least 8 characters with an uppercase letter, a lowercase letter, and a number.
                    </p>
                )}

                <FormField
                    id="confirm_password"
                    label="Confirm password"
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
                    Create account
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-foreground hover:underline">
                    Sign in
                </Link>
            </p>
        </>
    );
}
