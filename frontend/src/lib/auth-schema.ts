import { z } from "zod";

const PASSWORD_MIN_LENGTH = 8;

export const loginSchema = z.object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`),
});

export const registerSchema = z.object({
    email: z.email("Enter a valid email address."),

    username: z.string().min(1, "Username is required.").max(100, "Userame cannot exceed 100 characters."),

    first_name: z.string(),
    last_name: z.string(),

    password: z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`),

    confirm_password: z.string(),
    }).refine( 
        (data) => data.password === data.confirm_password,{
        message: "Passwords do not match.",
        path: ["confirm_password"],
        }
    );

export type LoginSchema = z.infer<typeof loginSchema>;

export type RegisterSchema = z.infer<typeof registerSchema>;