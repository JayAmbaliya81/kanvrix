import {
    useEffect,
    useId,
    useRef,
} from "react";

import { X } from "lucide-react";

import clsx from "clsx";

export default function NotificationDialog({
    title,
    description,
    children,
    onClose,
    isBusy = false,
    className,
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

    const handleCancel = (event) => {
        event.preventDefault();

        if (!isBusy) {
            onClose();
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
            onCancel={handleCancel}
            className={clsx(
                "fixed inset-0 m-auto",
                "max-h-[90dvh] w-[calc(100%_-_2rem)]",
                "max-w-lg overflow-y-auto",
                "rounded-xl border border-zinc-800",
                "bg-zinc-950 text-zinc-100",
                "shadow-xl backdrop:bg-black/70",
                className,
            )}
        >
            <header className="flex items-start justify-between gap-4 border-b border-zinc-800 p-5">
                <div className="min-w-0 space-y-1.5">
                    <h2
                        id={titleId}
                        className="text-base font-semibold text-zinc-100"
                    >
                        {title}
                    </h2>

                    {description && (
                        <p
                            id={descriptionId}
                            className="text-sm leading-relaxed text-zinc-500"
                        >
                            {description}
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Close dialog"
                    disabled={isBusy}
                    onClick={onClose}
                    className="
                        rounded-md p-1.5
                        text-zinc-500
                        hover:bg-zinc-800
                        hover:text-zinc-200
                        disabled:opacity-30
                    "
                >
                    <X className="size-4" />
                </button>
            </header>

            {children}
        </dialog>
    );
}