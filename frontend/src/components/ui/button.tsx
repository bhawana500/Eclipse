import { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60 cursor-pointer",
    {
        variants: {
            variant: {
                default: "border border-white/10 bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]",
                outline: "border border-border bg-muted/60 text-foreground hover:bg-muted",
                ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
                destructive: "bg-destructive text-white hover:bg-destructive/90",
            },
            size: {
                sm: "h-8 px-3",
                default: "h-10 px-4",
                lg: "h-11 px-6",
                icon: "size-9",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

interface ButtonProps
    extends ComponentProps<"button">,
        VariantProps<typeof buttonVariants> {
    isLoading?: boolean;
}

export function Button({
    className,
    variant,
    size,
    isLoading = false,
    disabled,
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            className={cn(buttonVariants({ variant, size }), className)}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && <LoaderCircle className="size-4 animate-spin" />}
            {children}
        </button>
    );
}

export { buttonVariants };
