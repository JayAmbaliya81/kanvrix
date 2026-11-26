import {
    useEffect,
    useId,
    useRef,
} from "react";

import { X } from "lucide-react";
import clsx from "clsx";

const WIDTH_CLASSES = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
};

export default function InvitationDialog({
    title,
    description,
    children,
    footer,
    onClose,
    busy = false,
    size = "md",
}) {
    const dialogRef = useRef(null);

    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (!dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog.open) {
                dialog.close();
            }
        };
    }, []);

    const handleClose = () => {
        if (!busy) {
            onClose?.();
        }
    };

    const handleCancel = (event) => {
        event.preventDefault();

        handleClose();
    };

    const handleBackdropClick = (event) => {
        if (
            event.target ===
            event.currentTarget
        ) {
            handleClose();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={
                description
                    ? descriptionId
                    : undefined
            }
            aria-busy={busy}
            onCancel={handleCancel}
            onClick={handleBackdropClick}
            className={clsx(
                "fixed inset-0 m-auto",
                "max-h-[calc(100dvh-2rem)]",
                "w-[calc(100%-2rem)]",
                "overflow-hidden rounded-xl",
                "border border-zinc-800",
                "bg-zinc-950 text-zinc-100",
                "shadow-2xl",
                "backdrop:bg-black/70",
                WIDTH_CLASSES[size] ??
                    WIDTH_CLASSES.md,
            )}
        >
            <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
                <header className="flex shrink-0 items-start justify-between gap-4 border-b border-zinc-800 p-5">
                    <div className="min-w-0">
                        <h2
                            id={titleId}
                            className="text-lg font-semibold text-zinc-100"
                        >
                            {title}
                        </h2>

                        {description && (
                            <p
                                id={descriptionId}
                                className="mt-1 text-sm leading-relaxed text-zinc-500"
                            >
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        aria-label="Close dialog"
                        disabled={busy}
                        onClick={handleClose}
                        className="
                            flex size-8 shrink-0
                            items-center justify-center
                            rounded-lg text-zinc-500
                            hover:bg-zinc-800
                            hover:text-zinc-100
                            disabled:opacity-30
                        "
                    >
                        <X className="size-4" />
                    </button>
                </header>

                <div className="min-h-0 overflow-y-auto p-5">
                    {children}
                </div>

                {footer && (
                    <footer className="shrink-0 border-t border-zinc-800 p-5">
                        {footer}
                    </footer>
                )}
            </div>
        </dialog>
    );
}