"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import authService from "@/services/auth.service";
import { registerSchema, RegisterSchema } from "@/lib/auth-schema";

export default function RegisterForm() {
    const [serverError, setServerError] = useState<string | null>( null );

    const {re}
}