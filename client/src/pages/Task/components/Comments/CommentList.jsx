import { useMemo } from "react";

import {
    MessageSquare,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
} from "lucide-react";

import CommentItem from "./CommentItem";

import {
    createCommentLookup,
    getParentComment,
} from "@/utils/comment";

function CommentListLoading() {
    return (
        <div
            role="status"
            className="flex min-h-40 items-center justify-center gap-2"
        >
            <LoaderCircle className="size-5 animate-spin text-zinc-500" />

            <span className="text-sm text-zinc-500">
                Loading comments...
            </span>
        </div>
    );
}

function CommentListError({
    error,
    onRetry,
    isFetching,
}) {
    return (
        <div className="space-y-3 py-8 text-center">
            <AlertCircle className="mx-auto size-6 text-zinc-500" />

            <h3 className="text-sm font-medium text-zinc-300">
                Unable to load comments
            </h3>

            <p className="text-sm text-zinc-500">
                {error?.response?.data?.message ||
                    error?.message ||
                    "Something went wrong"}
            </p>

            <button
                type="button"
                disabled={isFetching}
                onClick={onRetry}
                className="
                    inline-flex items-center gap-2
                    rounded-lg border border-zinc-800
                    px-3 py-2 text-xs font-medium
                    text-zinc-300 hover:bg-zinc-800
                    disabled:opacity-50
                "
            >
                <RefreshCw className="size-3.5" />

                Try again
            </button>
        </div>
    );
}

function CommentListEmpty({
    hasComments,
}) {
    return (
        <div className="space-y-2 py-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                <MessageSquare className="size-5 text-zinc-500" />
            </div>

            <h3 className="text-sm font-medium text-zinc-300">
                {hasComments
                    ? "No comments on this page"
                    : "No comments yet"}
            </h3>

            <p className="text-sm text-zinc-500">
                {hasComments
                    ? "Navigate to another page."
                    : "Task discussions will appear here."}
            </p>
        </div>
    );
}

export default function CommentList({
    taskId,
    comments = [],
    totalDocs = 0,
    isPending = false,
    isError = false,
    isFetching = false,
    error,
    onRetry,
    onReply,
    canReply = false,
    disabled = false,
}) {
    const commentLookup = useMemo(
        () => createCommentLookup(comments),
        [comments],
    );

    if (isPending) {
        return <CommentListLoading />;
    }

    if (isError && !comments.length) {
        return (
            <CommentListError
                error={error}
                onRetry={onRetry}
                isFetching={isFetching}
            />
        );
    }

    if (!comments.length) {
        return (
            <CommentListEmpty
                hasComments={totalDocs > 0}
            />
        );
    }

    return (
        <div
            aria-busy={isFetching}
            className="divide-y divide-zinc-800"
        >
            {isError && (
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <p className="text-xs text-zinc-400">
                        Unable to refresh comments.
                        Showing previously loaded data.
                    </p>

                    <button
                        type="button"
                        disabled={isFetching}
                        onClick={onRetry}
                        className="text-xs text-zinc-300 underline disabled:opacity-50"
                    >
                        Retry
                    </button>
                </div>
            )}

            {comments.map((comment) => (
                <CommentItem
                    key={comment._id}
                    taskId={taskId}
                    comment={comment}
                    parentComment={getParentComment(
                        comment,
                        commentLookup,
                    )}
                    canReply={canReply}
                    onReply={onReply}
                    disabled={disabled}
                />
            ))}
        </div>
    );
}