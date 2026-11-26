import { cn } from "@/utils/cn";

export default function Card({
    children,
    className,
}) {
    return (
        <div
            className={cn(
                "w-full rounded-xl border border-zinc-800 bg-zinc-900 p-6",
                className,
            )}
        >
            {children}
        </div>
    );
}