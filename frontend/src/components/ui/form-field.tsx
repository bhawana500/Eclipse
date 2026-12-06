import { ReactNode } from "react";

interface FormFieldProps {
    id: string;
    label: string;
    error?: string;
    action?: ReactNode;
    children: ReactNode;
}

export function FormField({ id, label, error, action, children }: FormFieldProps) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between">
                <label htmlFor={id} className="text-sm font-medium">
                    {label}
                </label>
                {action}
            </div>
            {children}
            {error && (
                <p id={`${id}-error`} className="text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
