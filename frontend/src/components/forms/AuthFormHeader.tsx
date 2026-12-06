interface AuthFormHeaderProps {
    title: string;
    description: string;
}

export function AuthFormHeader({ title, description }: AuthFormHeaderProps) {
    return (
        <div className="mb-8 space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    );
}
