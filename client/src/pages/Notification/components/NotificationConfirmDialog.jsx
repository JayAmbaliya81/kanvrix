import {
    AlertTriangle,
    CheckCheck,
    LoaderCircle,
} from "lucide-react";

import clsx from "clsx";

import NotificationDialog from "./NotificationDialog";

export default function NotificationConfirmDialog({
    title,
    description,
    confirmLabel = "Confirm",
    destructive = false,
    isPending = false,
    error,
    onClose,
    onConfirm,
}) {
    const Icon = destructive
        ? AlertTriangle
        : CheckCheck;

    return (
        <NotificationDialog
            title={title}
            onClose={onClose}
            isBusy={isPending}
            className="max-w-md"
        >
            <div className="space-y-4 p-5">
                <div
                    className={clsx(
                        "flex size-11 items-center justify-center rounded-lg",

                        destructive
                            ? "bg-red-500/10 text-red-400"
                            : "bg-zinc-800 text-zinc-300",
                    )}
                >
                    <Icon className="size-5" />
                </div>

                <p className="wrap-anywhere text-sm leading-relaxed text-zinc-400">
                    {description}
                </p>

                {destructive && (
                    <p className="text-xs text-red-400">
                        This action cannot be undone.
                    </p>
                )}

                {error && (
                    <p
                        role="alert"
                        className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400"
                    >
                        {error}
                    </p>
                )}
            </div>

            <footer className="flex flex-wrap justify-end gap-2 border-t border-zinc-800 p-4">
                <button
                    type="button"
                    autoFocus
                    disabled={isPending}
                    onClick={onClose}
                    className="
                        rounded-lg border border-zinc-800
                        px-3 py-2 text-sm text-zinc-300
                        hover:bg-zinc-800
                        disabled:opacity-40
                    "
                >
                    Cancel
                </button>

                <button
                    type="button"
                    disabled={isPending}
                    onClick={onConfirm}
                    className={clsx(
                        "inline-flex items-center justify-center gap-2",
                        "rounded-lg px-3 py-2 text-sm font-medium",
                        "disabled:cursor-not-allowed disabled:opacity-50",

                        destructive
                            ? "bg-red-700 text-white hover:bg-red-600"
                            : "bg-zinc-200 text-zinc-950 hover:bg-white",
                    )}
                >
                    {isPending && (
                        <LoaderCircle className="size-4 animate-spin" />
                    )}

                    {isPending
                        ? "Processing..."
                        : confirmLabel}
                </button>
            </footer>
        </NotificationDialog>
    );
}