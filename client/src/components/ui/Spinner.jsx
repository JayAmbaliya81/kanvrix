import { LoaderCircle } from "lucide-react";

import { cn } from "@/utils/cn";

export default function Spinner({
    className,
    size = 20,
}) {
    return (
        <LoaderCircle
            size={size}
            aria-hidden="true"
            className={cn(
                "animate-spin",
                className,
            )}
        />
    );
}