import {
    useEffect,
    useId,
    useRef,
} from "react";

import { X } from "lucide-react";

export default function LabelDialog({
    title,
    description,
    children,
    onClose,
    isBusy = false,
}) {
    const dialogRef = useRef(null);

    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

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
        if (!isBusy) {
            onClose();
        }
    };

    const handleCancel = (event) => {
        event.preventDefault();
        handleClose();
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
            className="
                fixed inset-0 m-auto
                max-h-[calc(100dvh-2rem)]
                w-[calc(100%-2rem)] max-w-lg
                overflow-y-auto rounded-xl
                border border-zinc-800
                bg-zinc-950 p-0 text-zinc-100
                shadow-2xl
                backdrop:bg-black/70
            "
        >
            <header className="flex items-start justify-between gap-4 border-b border-zinc-800 p-5">
                <div className="space-y-1">
                    <h2
                        id={titleId}
                        className="text-lg font-semibold"
                    >
                        {title}
                    </h2>

                    {description && (
                        <p
                            id={descriptionId}
                            className="text-sm text-zinc-500"
                        >
                            {description}
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Close dialog"
                    disabled={isBusy}
                    onClick={handleClose}
                    className="
                        shrink-0 rounded-md p-1.5
                        text-zinc-500
                        hover:bg-zinc-800
                        hover:text-zinc-100
                        disabled:opacity-40
                    "
                >
                    <X className="size-5" />
                </button>
            </header>

            <div className="p-5">
                {children}
            </div>
        </dialog>
    );
}