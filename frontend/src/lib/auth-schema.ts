import { z } from "zod";

import {PASSWORD_MIN_LENGTH} from "./validations";

export const loginSchema = z.object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`),
});

export type LoginSchema = z.infer<typeof loginSchema> 