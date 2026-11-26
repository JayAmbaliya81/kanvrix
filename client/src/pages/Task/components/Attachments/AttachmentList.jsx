import {
    AlertCircle,
    Paperclip,
    RefreshCw,
    LoaderCircle,
} from "lucide-react";

import { clsx } from "clsx";

import AttachmentItem from "./AttachmentItem";

function AttachmentListSkeleton() {
    return (
        <div
            role="status"
            aria-label="Loading attachments"
            className="divide-y divide-zinc-800"
        >
            {Array.from({
                length: 3,
            }).map((_, index) => (
                <div
                    key={index}
                    className="flex animate-pulse items-start gap-3 py-4"
                >
                    <div className="size-12 shrink-0 rounded-lg bg-zinc-800" />

                    <div className="flex-1 space-y-2">
                        <div className="h-4 w-2/3 rounded bg-zinc-800" />

                        <div className="h-3 w-1/3 rounded bg-zinc-800/70" />

                        <div className="h-3 w-1/2 rounded bg-zinc-800/50" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function AttachmentListError({
    error,
    onRetry,
    isFetching,
    disabled,
}) {
    const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to load attachments.";

    return (
        <div
            role="alert"
            className="space-y-3 py-8 text-center"
        >
            <AlertCircle className="mx-auto size-7 text-zinc-500" />

            <p className="text-sm font-medium text-zinc-300">
                Unable to load attachments
            </p>

            <p className="wrap-anywhere text-xs text-zinc-500">
                {message}
            </p>

            <button
                type="button"
                disabled={isFetching || disabled}
                onClick={onRetry}
                className="
                    inline-flex items-center gap-2
                    rounded-lg border border-zinc-800
                    px-3 py-2 text-xs text-zinc-300
                    hover:bg-zinc-800
                    disabled:opacity-50
                "
            >
                <RefreshCw
                    className={clsx(
                        "size-3.5",
                        isFetching && "animate-spin",
                    )}
                />

                Try again
            </button>
        </div>
    );
}

function AttachmentListEmpty() {
    return (
        <div className="space-y-3 py-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                <Paperclip className="size-5 text-zinc-500" />
            </div>

            <div className="space-y-1">
                <p className="text-sm font-medium text-zinc-300">
                    No attachments yet
                </p>

                <p className="text-xs text-zinc-500">
                    Files associated with this task
                    will appear here.
                </p>
            </div>
        </div>
    );
}

export default function AttachmentList({
    attachments = [],
    totalDocs = 0,
    isPending = false,
    isFetching = false,
    isError = false,
    isPlaceholderData = false,
    disabled = false,
    error,
    onRetry,
    onDelete,
}) {
    if (isPending) {
        return <AttachmentListSkeleton />;
    }

    if (isError) {
        return (
            <AttachmentListError
                error={error}
                onRetry={onRetry}
                isFetching={isFetching}
                disabled={disabled}
            />
        );
    }

    if (
        attachments.length === 0 &&
        totalDocs === 0
    ) {
        return <AttachmentListEmpty />;
    }

    if (attachments.length === 0) {
        return (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-zinc-500">
                {isFetching && (
                    <LoaderCircle className="size-4 animate-spin" />
                )}

                {isFetching
                    ? "Loading attachments..."
                    : "No attachments on this page."}
            </div>
        );
    }

    const actionsDisabled =
        disabled ||
        isFetching ||
        isPlaceholderData;

    return (
        <div
            aria-busy={isFetching}
            className={clsx(
                "divide-y divide-zinc-800",
                "transition-opacity",
                isPlaceholderData && "opacity-50",
            )}
        >
            {attachments.map((attachment) => (
                <AttachmentItem
                    key={attachment._id}
                    attachment={attachment}
                    onDelete={onDelete}
                    disabled={actionsDisabled}
                />
            ))}
        </div>
    );
}