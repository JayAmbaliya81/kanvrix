import { useState } from "react";

import {
    MessageSquare,
    RefreshCw,
} from "lucide-react";

import { clsx } from "clsx";

import {
    useQueryClient,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    getComments,
} from "@/api/comment.api";

import {
    useComments,
} from "@/hooks/comment/useComment";

import {
    COMMENT_DEFAULT_FILTERS,
} from "@/constants/comment";

import {
    commentTaskIdSchema,
} from "@/validation/comment/comment.schema";

import {
    getCommentId,
} from "@/utils/comment";

import CommentList from "./CommentList";
import CommentPagination from "./CommentPagination";
import CommentComposer from "./CommentComposer";

const EMPTY_COMMENTS = [];

function TaskCommentContent({
    taskId,
    projectId,
    organizationId,
    disabled,
}) {
    const queryClient = useQueryClient();

    const [filters, setFilters] = useState(
        COMMENT_DEFAULT_FILTERS,
    );

    const [replyTo, setReplyTo] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        data,
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = useComments(taskId, filters);

    const comments =
        data?.docs ?? EMPTY_COMMENTS;

    const totalDocs =
        data?.totalDocs ?? 0;

    const limit =
        data?.limit ?? filters.limit;

    const canComment =
        commentTaskIdSchema.safeParse(
            organizationId,
        ).success;

    const controlsDisabled =
        disabled || isSubmitting;

    // Correct out-of-range pagination
    if (
        data &&
        !isFetching &&
        !isError
    ) {
        const totalPages = Math.max(
            1,
            Math.ceil(data.totalDocs / data.limit),
        );

        if (filters.page > totalPages) {
            setFilters((previous) => ({
                ...previous,
                page: totalPages,
            }));
        }
    }

    const handlePageChange = (page) => {
        if (
            controlsDisabled ||
            isFetching ||
            page < 1
        ) {
            return;
        }

        setFilters((previous) => ({
            ...previous,
            page,
        }));
    };

    const handleReply = (comment) => {
        if (
            controlsDisabled ||
            !canComment ||
            !getCommentId(comment) ||
            getCommentId(comment.taskId) !== taskId
        ) {
            return;
        }

        setReplyTo(comment);
    };

    const handleCancelReply = () => {
        setReplyTo(null);
    };

    const handleCommentCreated = async () => {
        try {
            const latestData =
                await queryClient.fetchQuery({
                    queryKey:
                        QUERY_KEYS.comment.list(
                            taskId,
                            filters,
                        ),

                    queryFn: ({ signal }) =>
                        getComments(
                            taskId,
                            filters,
                            signal,
                        ),

                    staleTime: 0,
                });

            const lastPage = Math.max(
                1,
                Math.ceil(
                    latestData.totalDocs /
                    latestData.limit,
                ),
            );

            setFilters((previous) => ({
                ...previous,
                page: lastPage,
            }));
        } catch {
            // The comment was already created.
            // Keep the current page if refreshing fails.
        }
    };

    return (
        <section
            aria-label="Task comments"
            className="min-w-0 space-y-4 rounded-xl border border-zinc-800 p-4"
        >
            <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <MessageSquare className="size-4 text-zinc-500" />

                    <h2 className="text-sm font-medium text-zinc-200">
                        Comments
                    </h2>

                    {data && (
                        <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-xs tabular-nums text-zinc-400">
                            {totalDocs}
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Refresh comments"
                    title="Refresh comments"
                    disabled={
                        isFetching ||
                        controlsDisabled
                    }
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
            </header>

            <div className="border-t border-zinc-800">
                <CommentList
                    taskId={taskId}
                    comments={comments}
                    totalDocs={totalDocs}
                    isPending={isPending}
                    isFetching={isFetching}
                    isError={isError}
                    error={error}
                    onRetry={() => refetch()}
                    canReply={canComment && !isError}
                    onReply={handleReply}
                    disabled={controlsDisabled}
                />
            </div>

            {data && (
                <CommentPagination
                    page={filters.page}
                    limit={limit}
                    totalDocs={totalDocs}
                    onPageChange={handlePageChange}
                    isFetching={isFetching}
                    disabled={
                        isError ||
                        controlsDisabled
                    }
                />
            )}

            {canComment ? (
                <CommentComposer
                    taskId={taskId}
                    projectId={projectId}
                    organizationId={organizationId}
                    replyTo={replyTo}
                    onCancelReply={handleCancelReply}
                    onCreated={handleCommentCreated}
                    onSubmittingChange={setIsSubmitting}
                    disabled={
                        disabled ||
                        isPending ||
                        isError
                    }
                />
            ) : (
                <p className="border-t border-zinc-800 pt-4 text-sm text-zinc-500">
                    Comments are read-only because the
                    organization context is unavailable.
                </p>
            )}
        </section>
    );
}

export default function TaskComments({
    taskId,
    projectId,
    organizationId,
    isArchived = false,
    disabled = false,
}) {
    const result =
        commentTaskIdSchema.safeParse(taskId);

    if (isArchived) {
        return (
            <section className="rounded-xl border border-zinc-800 p-4">
                <h2 className="text-sm font-medium text-zinc-300">
                    Comments
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                    Comments are unavailable for
                    archived tasks.
                </p>
            </section>
        );
    }

    if (!result.success) {
        return (
            <section className="rounded-xl border border-zinc-800 p-4">
                <h2 className="text-sm font-medium text-zinc-300">
                    Comments
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                    A valid task ID is required
                    to load comments.
                </p>
            </section>
        );
    }

    return (
        <TaskCommentContent
            key={result.data}
            taskId={result.data}
            projectId={getCommentId(projectId)}
            organizationId={
                getCommentId(organizationId)
            }
            disabled={disabled}
        />
    );
}