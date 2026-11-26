import { forwardRef } from "react";

import { LoaderCircle } from "lucide-react";

import { cn } from "@/utils/cn";

const variants = {
    primary:
        "bg-zinc-100 text-zinc-900 hover:bg-zinc-200",

    secondary:
        "border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800",

    danger:
        "bg-red-600 text-white hover:bg-red-500",
};

const Button = forwardRef(
    (
        {
            children,
            className,
            disabled = false,
            leftIcon,
            loading = false,
            rightIcon,
            type = "button",
            variant = "primary",
            ...props
        },
        ref,
    ) => {
        return (
            <button
                ref={ref}
                type={type}
                disabled={disabled || loading}
                className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
                    variants[variant],
                    className,
                )}
                {...props}
            >
                {loading && (
                    <LoaderCircle
                        size={16}
                        className="animate-spin"
                    />
                )}

                {!loading && leftIcon}

                <span>{children}</span>

                {!loading && rightIcon}
            </button>
        );
    },
);

Button.displayName = "Button";

export default Button;