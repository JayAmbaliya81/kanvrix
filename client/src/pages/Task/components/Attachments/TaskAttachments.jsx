import { useState } from "react";

import {
    Paperclip,
    RefreshCw,
    Upload,
} from "lucide-react";

import { clsx } from "clsx";

import {
    useAttachments,
} from "@/hooks/attachment/useAttachment";

import {
    ATTACHMENT_DEFAULT_FILTERS,
    ATTACHMENT_PAGE_SIZE_OPTIONS,
} from "@/constants/attachment";

import {
    attachmentTaskIdSchema,
    attachmentOrganizationIdSchema,
    deleteAttachmentSchema,
} from "@/validation/attachment/attachment.schema";

import {
    getAttachmentId,
    getAttachmentPagination,
} from "@/utils/attachment";

import AttachmentList from "./AttachmentList";
import AttachmentPagination from "./AttachmentPagination";
import AttachmentUploadDialog from "./AttachmentUploadDialog";
import DeleteAttachmentDialog from "./DeleteAttachmentDialog";

const EMPTY_ATTACHMENTS = [];

function AttachmentUnavailable({ message }) {
    return (
        <section className="space-y-3 rounded-xl border border-zinc-800 p-4">
            <header className="flex items-center gap-2">
                <Paperclip className="size-4 text-zinc-500" />

                <h2 className="text-sm font-medium text-zinc-300">
                    Attachments
                </h2>
            </header>

            <p className="text-sm text-zinc-500">
                {message}
            </p>
        </section>
    );
}

function TaskAttachmentContent({
    taskId,
    projectId,
    organizationId,
    disabled,
}) {
    const [filters, setFilters] = useState(
        () => ({
            ...ATTACHMENT_DEFAULT_FILTERS,
        }),
    );

    const [isUploadOpen, setIsUploadOpen] =
        useState(false);

    const [selectedAttachment, setSelectedAttachment] =
        useState(null);

    const {
        data,
        isPending,
        isFetching,
        isError,
        isPlaceholderData,
        error,
        refetch,
    } = useAttachments(taskId, filters);

    const attachments =
        data?.docs ?? EMPTY_ATTACHMENTS;

    const totalDocs = data?.totalDocs ?? 0;

    const { totalPages } =
        getAttachmentPagination(data);

    const hasValidOrganization =
        attachmentOrganizationIdSchema.safeParse(
            organizationId,
        ).success;

    const isDialogOpen =
        isUploadOpen ||
        selectedAttachment !== null;

    const controlsDisabled =
        disabled ||
        isFetching ||
        isPlaceholderData ||
        isDialogOpen;

    const canUpload =
        hasValidOrganization &&
        Boolean(data) &&
        !isError &&
        !isPending;

    // Correct an out-of-range page after deletion.
    // No synchronous state update inside useEffect.
    if (
        data &&
        !isFetching &&
        !isError &&
        !isPlaceholderData &&
        filters.page > totalPages
    ) {
        setFilters((previous) => ({
            ...previous,
            page: totalPages,
        }));
    }

    const handlePageChange = (page) => {
        if (
            controlsDisabled ||
            !Number.isInteger(page) ||
            page < 1 ||
            page > totalPages
        ) {
            return;
        }

        setFilters((previous) => ({
            ...previous,
            page,
        }));
    };

    const handleLimitChange = (limit) => {
        if (
            controlsDisabled ||
            !ATTACHMENT_PAGE_SIZE_OPTIONS.includes(limit)
        ) {
            return;
        }

        setFilters({
            page: 1,
            limit,
        });
    };

    const handleUploaded = () => {
        setFilters((previous) => ({
            ...previous,
            page: 1,
        }));
    };

    const handleDelete = (attachment) => {
        if (
            controlsDisabled ||
            isError ||
            isPending
        ) {
            return;
        }

        const result =
            deleteAttachmentSchema.safeParse({
                taskId,
                attachmentId:
                    getAttachmentId(attachment),
            });

        if (
            !result.success ||
            getAttachmentId(
                attachment.taskId,
            ) !== taskId
        ) {
            return;
        }

        setSelectedAttachment(attachment);
    };

    return (
        <section
            aria-label="Task attachments"
            className="
                min-w-0 space-y-4 rounded-xl
                border border-zinc-800 p-4
            "
        >
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Paperclip className="size-4 text-zinc-500" />

                    <h2 className="text-sm font-medium text-zinc-200">
                        Attachments
                    </h2>

                    {data && (
                        <span className="
                            rounded-md bg-zinc-800
                            px-1.5 py-0.5 text-xs
                            tabular-nums text-zinc-400
                        ">
                            {totalDocs}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        aria-label="Refresh attachments"
                        title="Refresh attachments"
                        disabled={controlsDisabled}
                        onClick={() => refetch()}
                        className="
                            rounded-md border border-zinc-800
                            p-2 text-zinc-500
                            hover:bg-zinc-800
                            hover:text-zinc-200
                            disabled:opacity-50
                        "
                    >
                        <RefreshCw
                            className={clsx(
                                "size-3.5",
                                isFetching && "animate-spin",
                            )}
                        />
                    </button>

                    {hasValidOrganization && (
                        <button
                            type="button"
                            disabled={
                                controlsDisabled ||
                                !canUpload
                            }
                            onClick={() =>
                                setIsUploadOpen(true)
                            }
                            className="
                                inline-flex items-center gap-2
                                rounded-md bg-zinc-200
                                px-3 py-2 text-xs font-medium
                                text-zinc-950 hover:bg-white
                                disabled:cursor-not-allowed
                                disabled:opacity-40
                            "
                        >
                            <Upload className="size-3.5" />
                            Upload
                        </button>
                    )}
                </div>
            </header>

            {!hasValidOrganization && (
                <p className="rounded-lg border border-zinc-800 p-3 text-xs text-zinc-500">
                    Uploading is unavailable because
                    the task's organization context
                    could not be resolved.
                </p>
            )}

            <div className="border-t border-zinc-800">
                <AttachmentList
                    attachments={attachments}
                    totalDocs={totalDocs}
                    isPending={isPending}
                    isFetching={isFetching}
                    isError={isError}
                    isPlaceholderData={
                        isPlaceholderData
                    }
                    disabled={controlsDisabled}
                    error={error}
                    onRetry={() => refetch()}
                    onDelete={handleDelete}
                />
            </div>

            {data && !isError && (
                <AttachmentPagination
                    data={data}
                    onPageChange={handlePageChange}
                    onLimitChange={handleLimitChange}
                    isFetching={isFetching}
                    disabled={controlsDisabled}
                />
            )}

            {isUploadOpen && (
                <AttachmentUploadDialog
                    taskId={taskId}
                    projectId={projectId}
                    organizationId={organizationId}
                    onClose={() =>
                        setIsUploadOpen(false)
                    }
                    onUploaded={handleUploaded}
                />
            )}

            {selectedAttachment && (
                <DeleteAttachmentDialog
                    key={selectedAttachment._id}
                    attachment={selectedAttachment}
                    taskId={taskId}
                    projectId={projectId}
                    onClose={() =>
                        setSelectedAttachment(null)
                    }
                />
            )}
        </section>
    );
}

export default function TaskAttachments({
    taskId,
    projectId,
    organizationId,
    isArchived = false,
    disabled = false,
}) {
    const result =
        attachmentTaskIdSchema.safeParse(
            taskId,
        );

    if (isArchived) {
        return (
            <AttachmentUnavailable
                message="Attachments are unavailable for archived tasks."
            />
        );
    }

    if (!result.success) {
        return (
            <AttachmentUnavailable
                message="A valid task ID is required to load attachments."
            />
        );
    }

    return (
        <TaskAttachmentContent
            key={result.data}
            taskId={result.data}
            projectId={projectId}
            organizationId={organizationId}
            disabled={disabled}
        />
    );
}