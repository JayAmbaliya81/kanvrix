import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    useForm,
    useWatch,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Upload, X } from "lucide-react";
import { toast } from "sonner";

import {
    ATTACHMENT_MAX_FILES,
} from "@/constants/attachment";

import {
    attachmentFileSchema,
    attachmentFormSchema,
    uploadAttachmentSchema,
} from "@/validation/attachment/attachment.schema";

import {
    useUploadAttachments,
} from "@/hooks/attachment/useAttachment";

import {
    invalidateAttachmentQueries,
} from "@/utils/attachmentCache";

import AttachmentDropzone from "./AttachmentDropzone";
import SelectedAttachmentList from "./SelectedAttachmentList";
import UploadProgress from "./UploadProgress";

export default function AttachmentUploadDialog({
    taskId,
    projectId,
    organizationId,
    onClose,
    onUploaded,
}) {
    const dialogRef = useRef(null);
    const submissionLock = useRef(false);
    const titleId = useId();

    const queryClient = useQueryClient();
    const mutation = useUploadAttachments();

    const [selectionErrors, setSelectionErrors] =
        useState([]);

    const [serverError, setServerError] =
        useState("");

    const [progress, setProgress] =
        useState(null);

    const [isUploading, setIsUploading] =
        useState(false);

    const [needsReview, setNeedsReview] =
        useState(false);

    const {
        control,
        getValues,
        setValue,
        clearErrors,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(
            attachmentFormSchema,
        ),

        defaultValues: {
            files: [],
        },
    });

    const files = useWatch({
        control,
        name: "files",
    }) ?? [];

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

    const updateFiles = (nextFiles) => {
        setValue("files", nextFiles, {
            shouldDirty: true,
            shouldValidate: nextFiles.length > 0,
        });

        if (nextFiles.length === 0) {
            clearErrors("files");
        }
    };

    const handleFilesSelected = (incomingFiles) => {
        if (submissionLock.current) {
            return;
        }

        const nextFiles = [
            ...getValues("files"),
        ];

        const rejected = [];

        for (const file of incomingFiles) {
            const result =
                attachmentFileSchema.safeParse(file);

            if (!result.success) {
                rejected.push(
                    ...result.error.issues.map(
                        (issue) => issue.message,
                    ),
                );

                continue;
            }

            if (
                nextFiles.length >=
                ATTACHMENT_MAX_FILES
            ) {
                rejected.push(
                    `${file.name}: maximum 3 files per upload.`,
                );

                continue;
            }

            nextFiles.push(file);
        }

        setSelectionErrors(rejected);
        updateFiles(nextFiles);
    };

    const handleRemove = (index) => {
        if (submissionLock.current) {
            return;
        }

        updateFiles(
            getValues("files").filter(
                (_, currentIndex) =>
                    currentIndex !== index,
            ),
        );

        setSelectionErrors([]);
    };

    const handleClear = () => {
        if (submissionLock.current) {
            return;
        }

        updateFiles([]);
        setSelectionErrors([]);
    };

    const handleClose = () => {
        if (!submissionLock.current) {
            onClose();
        }
    };

    const handleUpload = async (values) => {
        if (
            submissionLock.current ||
            needsReview
        ) {
            return;
        }

        const result =
            uploadAttachmentSchema.safeParse({
                taskId,
                organizationId,
                files: values.files,
            });

        if (!result.success) {
            setServerError(
                result.error.issues
                    .map((issue) => issue.message)
                    .join(". "),
            );

            return;
        }

        submissionLock.current = true;

        setIsUploading(true);
        setProgress(null);
        setServerError("");
        setSelectionErrors([]);

        let succeeded = false;

        try {
            await mutation.mutateAsync({
                ...result.data,

                onUploadProgress: (event) => {
                    const total = event.total;

                    if (
                        typeof total === "number" &&
                        total > 0
                    ) {
                        setProgress(
                            Math.min(
                                100,
                                Math.round(
                                    (event.loaded / total) *
                                    100,
                                ),
                            ),
                        );
                    }
                },
            });

            succeeded = true;
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Unable to upload attachments.";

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
            setIsUploading(false);
        }

        if (succeeded) {
            toast.success(
                "Attachments uploaded successfully.",
            );

            onUploaded?.();
            onClose();
        }
    };
    const handleFormSubmit = (event) => {
        event.preventDefault();

        if (submissionLock.current || needsReview) {
            return;
        }

        void handleSubmit(handleUpload)(event);
    };

    const formError =
        errors.files?.message ||
        errors.files?.root?.message;

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            className="
                fixed inset-0 m-auto
                max-h-[90dvh] w-[calc(100%-2rem)]
                max-w-xl overflow-y-auto
                rounded-xl border border-zinc-800
                bg-zinc-950 p-0 text-zinc-100
                shadow-xl backdrop:bg-black/70
            "
        >
            <form
                onSubmit={handleFormSubmit}
                className="space-y-5 p-5 sm:p-6"
            >
                <header className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                        <h2
                            id={titleId}
                            className="text-lg font-semibold"
                        >
                            Upload attachments
                        </h2>

                        <p className="text-sm text-zinc-500">
                            Add files to this task.
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Close upload dialog"
                        disabled={isUploading}
                        onClick={handleClose}
                        className="
                            rounded-md p-2 text-zinc-500
                            hover:bg-zinc-800
                            disabled:opacity-40
                        "
                    >
                        <X className="size-4" />
                    </button>
                </header>

                <AttachmentDropzone
                    selectedCount={files.length}
                    onFilesSelected={handleFilesSelected}
                    disabled={isUploading || needsReview}
                />

                {selectionErrors.length > 0 && (
                    <div
                        role="alert"
                        className="
                            space-y-2 rounded-lg
                            border border-red-900/50
                            bg-red-950/20 p-3
                            text-xs text-red-400
                        "
                    >
                        {selectionErrors.map(
                            (message, index) => (
                                <p
                                    key={index}
                                    className="wrap-anywhere"
                                >
                                    {message}
                                </p>
                            ),
                        )}
                    </div>
                )}

                <SelectedAttachmentList
                    files={files}
                    onRemove={handleRemove}
                    onClear={handleClear}
                    disabled={isUploading || needsReview}
                />

                {formError && (
                    <p role="alert" className="text-xs text-red-400">
                        {formError}
                    </p>
                )}

                {isUploading && (
                    <UploadProgress progress={progress} />
                )}

                {serverError && (
                    <div
                        role="alert"
                        className="
                            space-y-2 rounded-lg
                            border border-red-900/50
                            bg-red-950/20 p-3
                            text-sm text-red-400
                        "
                    >
                        <div className="flex items-start gap-2">
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />

                            <p className="wrap-anywhere">
                                {serverError}
                            </p>
                        </div>

                        {needsReview && (
                            <p className="text-xs leading-relaxed text-zinc-400">
                                Some files may already have been
                                uploaded. Close this dialog and
                                review the attachment list before
                                starting another upload.
                            </p>
                        )}
                    </div>
                )}

                <footer className="flex flex-wrap justify-end gap-2 border-t border-zinc-800 pt-4">
                    <button
                        type="button"
                        disabled={isUploading}
                        onClick={handleClose}
                        className="
                            rounded-lg border border-zinc-800
                            px-4 py-2 text-sm text-zinc-300
                            hover:bg-zinc-800
                            disabled:opacity-40
                        "
                    >
                        {needsReview ? "Close and review" : "Cancel"}
                    </button>

                    {!needsReview && (
                        <button
                            type="submit"
                            disabled={
                                isUploading ||
                                files.length === 0
                            }
                            className="
                                inline-flex items-center gap-2
                                rounded-lg bg-zinc-200
                                px-4 py-2 text-sm font-medium
                                text-zinc-950 hover:bg-white
                                disabled:cursor-not-allowed
                                disabled:opacity-40
                            "
                        >
                            <Upload className="size-4" />

                            {isUploading
                                ? "Uploading..."
                                : `Upload ${files.length} file${files.length !== 1 ? "s" : ""}`}
                        </button>
                    )}
                </footer>
            </form>
        </dialog>
    );
}