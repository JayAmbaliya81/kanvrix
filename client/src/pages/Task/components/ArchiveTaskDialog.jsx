import {
    useEffect,
    useRef,
} from "react";

import {
    Archive,
    LoaderCircle,
} from "lucide-react";

export default function ArchiveTaskDialog({
    open,
    taskTitle,
    isArchiving = false,
    onClose,
    onConfirm,
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    const handleCancel = (event) => {
        event.preventDefault();

        if (!isArchiving) {
            onClose();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            onCancel={handleCancel}
            aria-labelledby="archive-task-title"
            aria-describedby="archive-task-description"
            className="
                fixed inset-0 m-auto
                w-[calc(100%-2rem)] max-w-md
                rounded-xl border border-zinc-800
                bg-zinc-950 p-0 text-zinc-100
                shadow-2xl backdrop:bg-black/70
            "
        >
            <div className="space-y-5 p-6">
                <div className="flex size-11 items-center justify-center rounded-lg bg-red-500/10">
                    <Archive className="size-5 text-red-400" />
                </div>

                <div className="space-y-2">
                    <h2
                        id="archive-task-title"
                        className="text-lg font-semibold"
                    >
                        Archive task?
                    </h2>

                    <p
                        id="archive-task-description"
                        className="text-sm leading-relaxed text-zinc-400"
                    >
                        You are about to archive{" "}
                        <span className="break-words font-medium text-zinc-200">
                            {taskTitle}
                        </span>
                        .
                    </p>

                    <p className="text-sm leading-relaxed text-zinc-500">
                        This task will no longer appear in the task
                        list or board. It cannot currently be restored
                        through the application.
                    </p>
                </div>

                <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
                    <button
                        type="button"
                        autoFocus
                        disabled={isArchiving}
                        onClick={onClose}
                        className="
                            rounded-lg border border-zinc-800
                            px-4 py-2 text-sm font-medium
                            text-zinc-300 hover:bg-zinc-800
                            disabled:opacity-50
                        "
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={isArchiving}
                        onClick={onConfirm}
                        className="
                            inline-flex items-center justify-center
                            gap-2 rounded-lg bg-red-600
                            px-4 py-2 text-sm font-medium
                            text-white hover:bg-red-500
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        {isArchiving && (
                            <LoaderCircle className="size-4 animate-spin" />
                        )}

                        {isArchiving
                            ? "Archiving..."
                            : "Archive task"}
                    </button>
                </div>
            </div>
        </dialog>
    );
}