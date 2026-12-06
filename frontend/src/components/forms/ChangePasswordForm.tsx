"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordInput } from "@/components/ui/password-input";
import authService from "@/services/auth.service";
import { applyApiFieldErrors, getApiErrorMessage } from "@/lib/api-error";
import { changePasswordSchema, ChangePasswordSchema } from "@/lib/auth-schema";

const CHANGE_PASSWORD_FIELDS = ["current_password", "new_password", "confirm_password"] as const;

export default function ChangePasswordForm() {
    const [serverError, setServerError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ChangePasswordSchema>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            current_password: "",
            new_password: "",
            confirm_password: "",
        },
    });

    const onSubmit = async (data: ChangePasswordSchema) => {
        setServerError(null);
        setSuccessMessage(null);

        try {
            const response = await authService.changePassword(data);
            setSuccessMessage(response.message);
            reset();
        } catch (error: unknown) {
            if (!applyApiFieldErrors(error, setError, CHANGE_PASSWORD_FIELDS)) {
                setServerError(getApiErrorMessage(error));
            }
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4" noValidate>
            {serverError && <Alert>{serverError}</Alert>}
            {successMessage && <Alert variant="success">{successMessage}</Alert>}

            <FormField
                id="current_password"
                label="Current password"
                error={errors.current_password?.message}
            >
                <PasswordInput
                    id="current_password"
                    autoComplete="current-password"
                    aria-invalid={!!errors.current_password}
                    {...register("current_password")}
                />
            </FormField>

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

            <Button type="submit" isLoading={isSubmitting}>
                Update password
            </Button>
        </form>
    );
}
