"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import authService from "@/services/auth.service";
import { registerSchema, RegisterSchema } from "@/lib/auth-schema";

export default function RegisterForm() {
    const [serverError, setServerError] = useState<string | null>( null );

    const {
        register, 
        handleSubmit, 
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
            await authService.register(data);

        } catch (error:unknown){

            const axiosError = error as {
                response?: { data?: Record<string, string[] | string>;};
            };

            const responseData = axiosError.response?.data;

            if (responseData) {
                const firstError = Object.values(responseData)[0];

                if (Array.isArray(firstError)) {
                    setServerError(firstError[0]);
                } else if (typeof firstError === "string") {
                    setServerError(firstError);
                } else {
                    setServerError("Registration failed. Please check your details.");
                }
            } else {
                setServerError("Registration failed. Please try again");
            }
        }
    };

}