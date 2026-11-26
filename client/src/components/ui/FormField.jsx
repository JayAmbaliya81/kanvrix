import { cn } from "@/utils/cn";


export default function FormField({
    children,
    className,
    error,
    htmlFor,
    label,
    required = false,
}) {
    return (
        <div className={cn("space-y-2", className)}>
            {label && (
                <label
                    htmlFor={htmlFor}
                    className="block text-sm font-medium text-zinc-200"
                >
                    {label}

                    {required && (
                        <span className="ml-1 text-red-500">
                            *
                        </span>
                    )}
                </label>
            )}

            {children}

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}