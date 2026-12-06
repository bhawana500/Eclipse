import axios from "axios";
import { FieldValues, Path, UseFormSetError } from "react-hook-form";

const firstMessage = (value: unknown): string | null => {
    if (typeof value === "string") {
        return value;
    }

    if (Array.isArray(value) && typeof value[0] === "string") {
        return value[0];
    }

    return null;
};

export const getApiErrorMessage = (
    error: unknown,
    fallback = "Something went wrong. Please try again."
): string => {
    if (!axios.isAxiosError(error)) {
        return fallback;
    }

    if (!error.response) {
        return "Unable to reach the server. Check your connection and try again.";
    }

    const data = error.response.data;

    if(!data || typeof data !== "object") {
        return fallback;
    }

    const detail = firstMessage(data.detail) ?? firstMessage(data.message);

    if (detail) {
        return detail;
    }

    for (const value of Object.values(data)) {
        const message = firstMessage(value);

        if (message) {
            return message;
        }
    }

    return fallback;
};

// Maps DRF field errors ({ email: ["Email already exists."] }) onto form fields.
// Returns true if at least one field error was applied.
export const applyApiFieldErrors = <T extends FieldValues>(
    error: unknown,
    setError: UseFormSetError<T>,
    fields: readonly Path<T>[]
): boolean => {
    if (!axios.isAxiosError(error) || !error.response?.data) {
        return false;
    }

    const data = error.response.data as Record<string, unknown>;
    let applied = false;

    for (const field of fields) {
        const message = firstMessage(data[field]);

        if (message) {
            setError(field, { type: "server", message });
            applied = true;
        }
    }

    return applied;
};
