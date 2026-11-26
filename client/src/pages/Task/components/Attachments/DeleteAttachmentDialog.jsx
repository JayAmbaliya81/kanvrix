import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    AlertCircle,
    LoaderCircle,
    Trash2,
    X,
} from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
    useDeleteAttachment,
} from "@/hooks/attachment/useAttachment";

import {
    deleteAttachmentSchema,
} from "@/validation/attachment/attachment.schema";

import {
    getAttachmentId,
    getAttachmentFileName,
    getAttachmentTypeLabel,
    formatAttachmentSize,
} from "@/utils/attachment";

import {
    invalidateAttachmentQueries,
} from "@/utils/attachmentCache";

import AttachmentThumbnail from "./AttachmentThumbnail";

export default function DeleteAttachmentDialog({
    attachment,
    taskId,
    projectId,
    onClose,
}) {
    const dialogRef = useRef(null);
    const submissionLock = useRef(false);

    const titleId = useId();
    const descriptionId = useId();

    const queryClient = useQueryClient();
    const mutation = useDeleteAttachment();

    const [isDeleting, setIsDeleting] =
        useState(false);

    const [serverError, setServerError] =
        useState("");

    const [needsReview, setNeedsReview] =
        useState(false);

    const fileName =
        getAttachmentFileName(attachment);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    const handleClose = () => {
        if (!submissionLock.current) {
            onClose();
        }
    };

    const handleDelete = async () => {
        if (
            submissionLock.current ||
            needsReview
        ) {
            return;
        }

        const result =
            deleteAttachmentSchema.safeParse({
                taskId,
                attachmentId:
                    getAttachmentId(attachment),
            });

        if (!result.success) {
            setServerError(
                "Invalid task or attachment identifier.",
            );

            return;
        }

        const attachmentTaskId =
            getAttachmentId(
                attachment.taskId,
            );

        if (attachmentTaskId !== taskId) {
            setServerError(
                "This attachment does not belong to the current task.",
            );

            return;
        }

        submissionLock.current = true;

        setIsDeleting(true);
        setServerError("");

        let succeeded = false;

        try {
            await mutation.mutateAsync(
                result.data,
            );

            succeeded = true;
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Unable to delete attachment.";

            setServerError(message);
            setNeedsReview(true);

            toast.error(message);
        } finally {
            await invalidateAttachmentQueries(
                queryClient,
                {
                    taskId,
                    projectId,
                },
            );

            submissionLock.current = false;
            setIsDeleting(false);
        }

        if (succeeded) {
            toast.success(
                "Attachment removed from the task.",
            );

            onClose();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            className="
                fixed inset-0 m-auto
                max-h-[90dvh]
                w-[calc(100%_-_2rem)]
                max-w-md overflow-y-auto
                rounded-xl border border-zinc-800
                bg-zinc-950 p-0 text-zinc-100
                shadow-xl backdrop:bg-black/70
            "
        >
            <div className="space-y-5 p-5">
                <header className="flex items-start gap-3">
                    <div className="
                        flex size-10 shrink-0
                        items-center justify-center
                        rounded-lg bg-red-950/50
                        text-red-400
                    ">
                        <Trash2 className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                        <h2
                            id={titleId}
                            className="text-lg font-semibold"
                        >
                            Delete attachment?
                        </h2>

                        <p className="text-xs text-zinc-500">
                            This action cannot be undone.
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={isDeleting}
                        onClick={handleClose}
                        aria-label="Close delete dialog"
                        className="
                            rounded-md p-2 text-zinc-500
                            hover:bg-zinc-800
                            disabled:opacity-40
                        "
                    >
                        <X className="size-4" />
                    </button>
                </header>

                <div className="flex items-center gap-3 rounded-lg border border-zinc-800 p-3">
                    <AttachmentThumbnail
                        attachment={attachment}
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                        <p className="wrap-anywhere text-sm font-medium text-zinc-200">
                            {fileName}
                        </p>

                        <p className="text-xs text-zinc-500">
                            {getAttachmentTypeLabel(
                                attachment.fileType,
                            )}
                            {" · "}
                            {formatAttachmentSize(
                                attachment.size,
                            )}
                        </p>
                    </div>
                </div>

                <p
                    id={descriptionId}
                    className="text-sm leading-relaxed text-zinc-400"
                >
                    This will permanently remove the
                    attachment from the task. Comments
                    referencing this attachment may no
                    longer be able to access it.
                </p>

                {serverError && (
                    <div
                        role="alert"
                        className="
                            space-y-2 rounded-lg
                            border border-red-900/50
                            bg-red-950/20 p-3
                            text-xs text-red-400
                        "
                    >
                        <div className="flex items-start gap-2">
                            <AlertCircle className="size-4 shrink-0" />

                            <p className="wrap-anywhere">
                                {serverError}
                            </p>
                        </div>

                        {needsReview && (
                            <p className="leading-relaxed text-zinc-400">
                                The deletion outcome may be
                                uncertain. Close this dialog
                                and review the refreshed list.
                            </p>
                        )}
                    </div>
                )}

                <footer className="flex flex-wrap justify-end gap-2 border-t border-zinc-800 pt-4">
                    <button
                        type="button"
                        autoFocus
                        disabled={isDeleting}
                        onClick={handleClose}
                        className="
                            rounded-lg border border-zinc-800
                            px-4 py-2 text-sm text-zinc-300
                            hover:bg-zinc-800
                            disabled:opacity-40
                        "
                    >
                        {needsReview
                            ? "Close and review"
                            : "Cancel"}
                    </button>

                    {!needsReview && (
                        <button
                            type="button"
                            disabled={isDeleting}
                            onClick={handleDelete}
                            className="
                                inline-flex items-center gap-2
                                rounded-lg bg-red-700
                                px-4 py-2 text-sm font-medium
                                text-white hover:bg-red-600
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            {isDeleting ? (
                                <LoaderCircle className="size-4 animate-spin" />
                            ) : (
                                <Trash2 className="size-4" />
                            )}

                            {isDeleting
                                ? "Deleting..."
                                : "Delete attachment"}
                        </button>
                    )}
                </footer>
            </div>
        </dialog>
    );
}