import { forwardRef } from "react";

import { cn } from "@/utils/cn";

const Input = forwardRef(
    (
        {
            className,
            error = false,
            type = "text",
            ...props
        },
        ref,
    ) => {
        return (
            <input
                ref={ref}
                type={type}
                className={cn(
                    "w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none transition-colors",
                    error
                        ? "border-red-500 focus:border-red-500"
                        : "border-zinc-700 focus:border-zinc-500",
                    "placeholder:text-zinc-500",
                    className,
                )}
                {...props}
            />
        );
    },
);

Input.displayName = "Input";

export default Input;