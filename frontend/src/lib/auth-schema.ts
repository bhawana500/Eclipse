import { z } from "zod";

const PASSWORD_MIN_LENGTH = 8;

// Mirrors backend accounts/validators.py validate_password_strength
const strongPassword = z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
    .regex(/\d/, "Password must contain at least one number.");

export const loginSchema = z.object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(1, "Password is required."),
});

export const registerSchema = z.object({
    email: z.email("Enter a valid email address."),

    username: z.string().trim().min(1, "Username is required.").max(100, "Username cannot exceed 100 characters."),

    first_name: z.string().max(150, "First name cannot exceed 150 characters."),
    last_name: z.string().max(150, "Last name cannot exceed 150 characters."),

    password: strongPassword,

    confirm_password: z.string(),
    }).refine(
        (data) => data.password === data.confirm_password,{
        message: "Passwords do not match.",
        path: ["confirm_password"],
        }
    );

export const forgotPasswordSchema = z.object({
    email: z.email("Enter a valid email address."),
});

export const resetPasswordSchema = z.object({
    new_password: strongPassword,
    confirm_password: z.string(),
    }).refine(
        (data) => data.new_password === data.confirm_password, {
        message: "Passwords do not match.",
        path: ["confirm_password"],
        }
    );

export const changePasswordSchema = z.object({
    current_password: z.string().min(1, "Current password is required."),
    new_password: strongPassword,
    confirm_password: z.string(),
    }).refine(
        (data) => data.new_password === data.confirm_password, {
        message: "Passwords do not match.",
        path: ["confirm_password"],
        }
    ).refine(
        (data) => data.current_password !== data.new_password, {
        message: "New password must be different from current password.",
        path: ["new_password"],
        }
    );

export type LoginSchema = z.infer<typeof loginSchema>;

export type RegisterSchema = z.infer<typeof registerSchema>;

export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;

export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;

export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;
